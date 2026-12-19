interface Env {
  DB?: any;
}

type ContactPayload = Record<string, unknown>;

const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  project: 100,
  budget: 100,
  location: 200,
  message: 5000,
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function optionalText(value: unknown): string | null {
  const text = cleanText(value);
  return text || null;
}

async function readPayload(request: Request): Promise<ContactPayload | null> {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  try {
    if (contentType.includes('application/json')) {
      const parsed = await request.json();
      return parsed && typeof parsed === 'object' ? (parsed as ContactPayload) : null;
    }
    if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const form = await request.formData();
      const data: ContactPayload = {};
      form.forEach((value, key) => {
        if (typeof value === 'string') data[key] = value;
      });
      return data;
    }
  } catch {
    return null;
  }
  return null;
}

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  if (!env.DB) {
    return json({ error: 'Database not configured' }, 500);
  }

  try {
    const data = await readPayload(request);
    if (!data) {
      return json({ error: 'Invalid request body' }, 400);
    }

    // Honeypot field: silently accept bot submissions without storing them.
    if (cleanText(data.website)) {
      return json({ success: true });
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

    const result = await env.DB.prepare(`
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

    return json({
      success: true,
      message: 'Contact form submitted successfully',
      id: result.meta?.last_row_id,
    });
  } catch (error) {
    console.error('Contact API error:', error);
    return json({ error: 'Internal server error' }, 500);
  }
}
