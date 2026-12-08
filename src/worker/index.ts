import { getTenant, helloWithCookie, helloWithToken } from './routes/api';
import { callbackEndpoint, loginEndpoint, logoutEndpoint, sessionEndpoint, tokenEndpoint } from './routes/auth';

type Handler = (request: Request) => Promise<Response>;

/**
 * API routes, keyed by path and then by HTTP method. Every path under /api/* reaches the Worker
 * (see `assets.run_worker_first` in wrangler.jsonc).
 */
const apiRoutes: Record<string, Partial<Record<string, Handler>>> = {
  '/api/auth/login': { GET: loginEndpoint },
  '/api/auth/callback': { GET: callbackEndpoint },
  '/api/auth/logout': { GET: logoutEndpoint },
  '/api/auth/session': { GET: sessionEndpoint },
  '/api/auth/token': { GET: tokenEndpoint },
  '/api/v1/hello-with-cookie': { POST: helloWithCookie },
  '/api/v1/hello-with-token': { POST: helloWithToken },
  '/api/v1/tenant': { GET: getTenant },
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    try {
      const methods = apiRoutes[pathname];
      if (methods) {
        const handler = methods[request.method];
        if (!handler) {
          return new Response(null, { status: 405, headers: { Allow: Object.keys(methods).join(', ') } });
        }
        return await handler(request);
      }

      if (pathname.startsWith('/api/')) {
        return Response.json({ error: 'Not Found' }, { status: 404 });
      }

      // Only /api/* is routed to the Worker (see wrangler.jsonc), so this is a fallback for local tooling.
      return await env.ASSETS.fetch(request);
    } catch (error: unknown) {
      console.error(error);
      return Response.json({ error: 'Internal Server Error' }, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
