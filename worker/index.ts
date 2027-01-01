/**
 * Cloudflare Worker entry for the `portfolio-studio` Worker.
 *
 * Serves the same built static site and contact API as the Pages project:
 * - www.veneth-studio.pages.dev -> 301 to https://veneth-studio.pages.dev
 * - /api/contact -> shared contact handler from functions/api/contact.ts
 * - everything else -> static assets from ./dist (Workers Static Assets)
 */
import { onRequest as contactHandler } from '../functions/api/contact';

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  DB?: unknown;
  RESEND_API_KEY?: string;
  CONTACT_NOTIFY_TO?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_WEBHOOK_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  TURNSTILE_SECRET_KEY?: string;
}

type WorkerContext = {
  waitUntil: (promise: Promise<unknown>) => void;
};

export default {
  async fetch(request: Request, env: Env, ctx: WorkerContext): Promise<Response> {
    const url = new URL(request.url);

    // Keep the same canonical-host redirect as the Pages middleware.
    if (url.hostname === 'www.veneth-studio.pages.dev') {
      return Response.redirect(
        `https://veneth-studio.pages.dev${url.pathname}${url.search}`,
        301
      );
    }

    // Do not expose Pages Functions source files (copied into dist by postbuild).
    if (url.pathname.startsWith('/functions/') || url.pathname.startsWith('/public/')) {
      return new Response('Not Found', { status: 404 });
    }

    if (url.pathname === '/api/contact' || url.pathname === '/api/contact/') {
      return contactHandler({
        request,
        env,
        waitUntil: (promise) => ctx.waitUntil(promise),
      });
    }

    return env.ASSETS.fetch(request);
  },
};
