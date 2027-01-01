interface Env {
  DB?: any;
  RESEND_API_KEY?: string;
  CONTACT_NOTIFY_TO?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_WEBHOOK_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  TURNSTILE_SECRET_KEY?: string;
}

// Maximum accepted request body. The form's own limits total well under this.
const MAX_BODY_BYTES = 25000;

// In-isolate throttle: best-effort only (isolates are short-lived and
// per-location). Edge WAF rate limiting is still the primary control.
const RATE_LIMIT = { max: 6, windowMs: 10 * 60 * 1000, maxKeys: 1000 };
const recentRequests = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string, now = Date.now()): boolean {
  if (!key) return false;
  if (recentRequests.size > RATE_LIMIT.maxKeys) {
    recentRequests.forEach((entry, k) => {
      if (entry.resetAt <= now) recentRequests.delete(k);
    });
  }
  const entry = recentRequests.get(key);
  if (!entry || entry.resetAt <= now) {
    recentRequests.set(key, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT.max;
}

function allowedOrigin(origin: string, requestUrl?: string): boolean {
  // Same-origin submissions (Pages production/previews and the Worker).
  if (requestUrl) {
    try {
      if (new URL(origin).origin === new URL(requestUrl).origin) return true;
    } catch {
      // Ignore malformed origins and fall through to the explicit allowlist.
    }
  }
  if (origin === 'https://veneth-studio.pages.dev') return true;
  // Cloudflare Pages preview / branch deployments for this project.
  if (/^https:\/\/[a-z0-9-]+\.veneth-studio\.pages\.dev$/.test(origin)) return true;
  // Local development only.
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return false;
}

type ContactPayload = Record<string, unknown>;

type Lead = {
  name: string;
  email: string;
  phone: string | null;
  project: string | null;
  budget: string | null;
  message: string;
  location: string | null;
};

const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  project: 100,
  budget: 100,
  location: 200,
  message: 5000,
};

const DEFAULT_NOTIFY_TO = 'venethck34@gmail.com';
const DEFAULT_FROM_EMAIL = 'Veneth Studio <onboarding@resend.dev>';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function optionalText(value: unknown): string | null {
  const text = cleanText(value);
  return text || null;
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function formatLeadText(lead: Lead): string {
  return [
    `New enquiry from ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || 'Not provided'}`,
    `Service: ${lead.project || 'Not specified'}`,
    `Budget: ${lead.budget || 'Not provided'}`,
    `Location: ${lead.location || 'Not provided'}`,
    '',
    'Message:',
    lead.message,
  ].join('\n');
}

function formatLeadHtml(lead: Lead): string {
  const rows: Array<[string, string | null]> = [
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Service', lead.project],
    ['Budget', lead.budget],
    ['Location', lead.location],
    ['Message', lead.message],
  ];
  const cells = rows
    .map(([label, value]) => {
      const display = value
        ? escapeHtml(value).replace(/\n/g, '<br>')
        : '<span style="color:#8a7a65;">Not provided</span>';
      return `<tr><th align="left" style="padding:6px 14px 6px 0;color:#6b5b45;vertical-align:top;">${label}</th><td style="padding:6px 0;color:#1a1612;">${display}</td></tr>`;
    })
    .join('');

  return `<div style="font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.6;color:#1a1612;"><h2 style="margin:0 0 14px;font-size:18px;">New enquiry from ${escapeHtml(lead.name)}</h2><table cellpadding="0" cellspacing="0" border="0">${cells}</table></div>`;
}

async function fetchWithTimeout(url: string, init: RequestInit, ms = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function notifyByEmail(env: Env, lead: Lead, subject: string, text: string): Promise<boolean> {
  const apiKey = cleanText(env.RESEND_API_KEY);
  if (!apiKey) return false;

  const to = cleanText(env.CONTACT_NOTIFY_TO) || DEFAULT_NOTIFY_TO;
  const from = cleanText(env.CONTACT_FROM_EMAIL) || DEFAULT_FROM_EMAIL;

  try {
    const response = await fetchWithTimeout('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: lead.email,
        subject,
        text,
        html: formatLeadHtml(lead),
      }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      console.error('Lead email notification failed:', response.status, body.slice(0, 500));
      return false;
    }
    return true;
  } catch (error) {
    console.error('Lead email notification error:', error);
    return false;
  }
}

async function notifyByWebhook(env: Env, lead: Lead, subject: string, text: string): Promise<boolean> {
  const url = cleanText(env.CONTACT_WEBHOOK_URL);
  if (!url) return false;

  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    console.error('Lead webhook notification skipped: invalid CONTACT_WEBHOOK_URL');
    return false;
  }

  let payload: unknown;
  if (
    host === 'discord.com' ||
    host === 'discordapp.com' ||
    host.endsWith('.discord.com') ||
    host.endsWith('.discordapp.com')
  ) {
    const fields = [
      { name: 'Email', value: lead.email.slice(0, 1024), inline: true },
      { name: 'Phone', value: (lead.phone || 'Not provided').slice(0, 1024), inline: true },
      { name: 'Service', value: (lead.project || 'Not specified').slice(0, 1024), inline: true },
      { name: 'Budget', value: (lead.budget || 'Not provided').slice(0, 1024), inline: true },
      { name: 'Location', value: (lead.location || 'Not provided').slice(0, 1024), inline: true },
      {
        name: 'Message',
        value: lead.message.length > 1024 ? `${lead.message.slice(0, 1021)}...` : lead.message,
        inline: false,
      },
    ];
    payload = {
      embeds: [
        {
          title: `New enquiry: ${lead.name}`.slice(0, 256),
          color: 0xc9a84c,
          fields,
          timestamp: new Date().toISOString(),
        },
      ],
    };
  } else if (host === 'hooks.slack.com') {
    payload = { text: `*${subject}*\n${text}` };
  } else {
    payload = { event: 'contact_submission', subject, ...lead };
  }

  try {
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      console.error('Lead webhook notification failed:', response.status, body.slice(0, 500));
      return false;
    }
    return true;
  } catch (error) {
    console.error('Lead webhook notification error:', error);
    return false;
  }
}

function escapeTelegramHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function notifyByTelegram(env: Env, lead: Lead): Promise<boolean> {
  const token = cleanText(env.TELEGRAM_BOT_TOKEN);
  const chatId = cleanText(env.TELEGRAM_CHAT_ID);
  if (!token || !chatId) return false;

  if (!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token)) {
    console.error('Lead Telegram notification skipped: invalid TELEGRAM_BOT_TOKEN');
    return false;
  }

  const lines = [
    '<b>New enquiry</b>',
    `<b>Name:</b> ${escapeTelegramHtml(lead.name)}`,
    `<b>Email:</b> ${escapeTelegramHtml(lead.email)}`,
    `<b>Phone:</b> ${escapeTelegramHtml(lead.phone || 'Not provided')}`,
    `<b>Service:</b> ${escapeTelegramHtml(lead.project || 'Not specified')}`,
    `<b>Budget:</b> ${escapeTelegramHtml(lead.budget || 'Not provided')}`,
    `<b>Location:</b> ${escapeTelegramHtml(lead.location || 'Not provided')}`,
    '',
    '<b>Message:</b>',
    escapeTelegramHtml(lead.message),
  ];
  const text = lines.join('\n');
  const body =
    text.length > 4000
      ? `${text.slice(0, 3997).replace(/&[a-zA-Z#]*$/, '')}...`
      : text;

  try {
    const response = await fetchWithTimeout(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: body,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const payload = (await response.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
    if (!response.ok || !payload?.ok) {
      console.error(
        'Lead Telegram notification failed:',
        response.status,
        (payload?.description || '').slice(0, 500)
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error('Lead Telegram notification error:', error);
    return false;
  }
}

async function notifyLead(env: Env, lead: Lead): Promise<boolean> {
  const hasEmail = Boolean(cleanText(env.RESEND_API_KEY));
  const hasWebhook = Boolean(cleanText(env.CONTACT_WEBHOOK_URL));
  const hasTelegram = Boolean(cleanText(env.TELEGRAM_BOT_TOKEN) && cleanText(env.TELEGRAM_CHAT_ID));

  if (!hasEmail && !hasWebhook && !hasTelegram) {
    console.warn(
      'Lead saved but no notification channel configured (set RESEND_API_KEY, CONTACT_WEBHOOK_URL, or TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID).'
    );
    return false;
  }

  const subject = oneLine(
    `New enquiry: ${lead.name} - ${lead.project || 'General'}`
  ).slice(0, 180);
  const text = formatLeadText(lead);

  const results = await Promise.all([
    hasEmail ? notifyByEmail(env, lead, subject, text) : Promise.resolve(false),
    hasWebhook ? notifyByWebhook(env, lead, subject, text) : Promise.resolve(false),
    hasTelegram ? notifyByTelegram(env, lead) : Promise.resolve(false),
  ]);

  return results.some(Boolean);
}

async function verifyTurnstile(env: Env, request: Request, token: string): Promise<boolean> {
  const secret = cleanText(env.TURNSTILE_SECRET_KEY);
  if (!secret) return true;
  if (!token) return false;

  const body = new URLSearchParams({ secret, response: token });
  const ip = cleanText(request.headers.get('cf-connecting-ip'));
  if (ip) body.set('remoteip', ip);

  try {
    const response = await fetchWithTimeout(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      }
    );
    const payload = (await response.json().catch(() => null)) as { success?: boolean } | null;
    return Boolean(payload?.success);
  } catch (error) {
    console.error('Turnstile verification error:', error);
    return false;
  }
}

async function readRawBody(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;
  if (!request.body) return '';

  // Stream the body so an oversized chunked upload is cancelled as soon as it
  // crosses the limit instead of being buffered in full.
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let tooLarge = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        tooLarge = true;
        await reader.cancel().catch(() => undefined);
        break;
      }
      chunks.push(value);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Already released by cancel().
    }
  }
  if (tooLarge) return null;

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function parsePayload(raw: string, contentType: string): ContactPayload | null {
  if (contentType.includes('application/json')) {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as ContactPayload)
        : null;
    } catch {
      return null;
    }
  }
  if (contentType.includes('application/x-www-form-urlencoded')) {
    const data: ContactPayload = {};
    new URLSearchParams(raw).forEach((value, key) => {
      data[key] = value;
    });
    return data;
  }
  return null;
}

export async function onRequest(context: {
  request: Request;
  env: Env;
  waitUntil?: (promise: Promise<unknown>) => void;
}): Promise<Response> {
  const { request, env } = context;

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  // Reject cross-site browser submissions. Requests with neither header are
  // allowed through to the rate limit below (curl/API clients omit Origin).
  const originHeader = cleanText(request.headers.get('origin'));
  const refererHeader = cleanText(request.headers.get('referer'));
  let source = originHeader;
  if (!source && refererHeader) {
    try {
      source = new URL(refererHeader).origin;
    } catch {
      source = refererHeader;
    }
  }
  if (source && !allowedOrigin(source, request.url)) {
    return json({ error: 'Forbidden' }, 403);
  }

  const clientIp = cleanText(request.headers.get('cf-connecting-ip'));
  if (isRateLimited(clientIp)) {
    return json({ error: 'Too many requests. Please try again later.' }, 429);
  }

  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (
    !contentType.includes('application/json') &&
    !contentType.includes('application/x-www-form-urlencoded')
  ) {
    return json({ error: 'Unsupported content type' }, 415);
  }

  try {
    const raw = await readRawBody(request);
    if (raw === null) {
      return json({ error: 'Request body too large' }, 413);
    }

    const data = parsePayload(raw, contentType);
    if (!data) {
      return json({ error: 'Invalid request body' }, 400);
    }

    // Honeypot field: silently accept bot submissions without storing them.
    if (cleanText(data.website)) {
      return json({ success: true });
    }

    if (!(await verifyTurnstile(env, request, cleanText(data.turnstileToken)))) {
      return json({ error: 'Verification failed. Please refresh the page and try again.' }, 403);
    }

    const name = cleanText(data.name);
    const email = cleanText(data.email);
    const phone = optionalText(data.phone);
    const project = optionalText(data.project);
    const budget = optionalText(data.budget);
    const message = cleanText(data.message);
    const location = optionalText(data.location);

    if (!name || !email || !message) {
      return json({ error: 'Name, email, and message are required' }, 400);
    }

    if (
      name.length > LIMITS.name ||
      email.length > LIMITS.email ||
      (phone && phone.length > LIMITS.phone) ||
      (project && project.length > LIMITS.project) ||
      (budget && budget.length > LIMITS.budget) ||
      (location && location.length > LIMITS.location) ||
      message.length > LIMITS.message
    ) {
      return json({ error: 'One or more fields are too long' }, 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return json({ error: 'Invalid email address' }, 400);
    }

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO contacts (name, email, phone, project_type, budget, message, location)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        name,
        email,
        phone,
        project,
        budget,
        message,
        location
      ).run();
    }

    const lead: Lead = { name, email, phone, project, budget, message, location };
    const notification = notifyLead(env, lead);
    if (typeof context.waitUntil === 'function') {
      context.waitUntil(notification);
    } else {
      await notification;
    }

    return json({ success: true });
  } catch (error) {
    console.error('Contact API error:', error);
    return json({ error: 'Internal server error' }, 500);
  }
}
