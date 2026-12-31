/**
 * Middleware: redirect www.veneth-studio.pages.dev to non-www canonical host.
 * Ensures link equity is consolidated and crawlers treat www and non-www as
 * the same host. Returns a 301 permanent redirect preserving path and query.
 */
export const onRequest = async (context: {
  request: Request;
  env: Record<string, unknown>;
  waitUntil?: (promise: Promise<unknown>) => void;
}): Promise<Response> => {
  const { request } = context
  const url = new URL(request.url)

  if (url.hostname === 'www.veneth-studio.pages.dev') {
    return Response.redirect(
      `https://veneth-studio.pages.dev${url.pathname}${url.search}`,
      301
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (context as any).next()
}
