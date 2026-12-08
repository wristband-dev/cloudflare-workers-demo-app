import { env } from 'cloudflare:workers';

import type { HelloWorldData, Tenant } from '../../shared/types';
import { requireJwt, requireSession } from '../auth-guards';

/**
 * Hello World API protected by the session cookie and CSRF token (SESSION strategy).
 */
export async function helloWithCookie(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const { session, failure } = await requireSession(request, { requireCsrf: true });
  if (failure) {
    return failure;
  }

  return session.saveToResponse(await helloResponse(request));
}

/**
 * Hello World API protected by a Wristband access token in the Authorization header (JWT strategy).
 */
export async function helloWithToken(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const failure = await requireJwt(request);
  if (failure) {
    return failure;
  }

  return helloResponse(request);
}

/**
 * Tenant API protected by the session cookie. It calls the Wristband Tenant API with the access token from the
 * session. Together with the client-side /server page, it replaces the server-side rendered (SSR) page of the
 * Next.js demo app.
 */
export async function getTenant(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const { session, failure } = await requireSession(request, { requireCsrf: false });
  if (failure) {
    return failure;
  }

  const { accessToken, tenantId = '' } = session;
  const tenantUrl = `https://${env.APPLICATION_VANITY_DOMAIN}/api/v1/tenants/${encodeURIComponent(tenantId)}`;
  const tenantResponse = await fetch(tenantUrl, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
  });

  if (tenantResponse.status !== 200) {
    throw new Error(`Get tenant failed. Status: [${tenantResponse.status}], Message: [${tenantResponse.statusText}]`);
  }

  const tenant: Tenant = await tenantResponse.json();
  return session.saveToResponse(Response.json(tenant));
}

async function helloResponse(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  const message = body && typeof body === 'object' && 'message' in body ? body.message : undefined;
  if (typeof message !== 'string' || !message.trim()) {
    return jsonResponse({ message: 'Request body must contain a non-empty "message" field' }, 400);
  }

  const currentTime = new Date().toISOString().split('.')[0];
  return jsonResponse({ message: `You said "${message}" at ${currentTime}` }, 200);
}

function jsonResponse(data: HelloWorldData, status: number): Response {
  return Response.json(data, { status });
}
