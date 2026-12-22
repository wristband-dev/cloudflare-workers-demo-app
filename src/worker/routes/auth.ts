import { WristbandError } from '@wristband/typescript-auth';

import { requireSession } from '../auth-guards';
import { getRequestSession, wristbandAuth } from '../wristband';

/**
 * Login Endpoint
 */
export async function loginEndpoint(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  // Redirect out to the Wristband authorize endpoint to start the login process via OAuth2/OIDC Auth Code flow.
  // The returned 302 response also carries the encrypted login state cookie.
  return wristbandAuth.login(request);
}

/**
 * Callback Endpoint
 */
export async function callbackEndpoint(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  // After the user authenticates, exchange the incoming authorization code for JWTs and also retrieve userinfo.
  // On success, the ready-made response redirects to the validated return URL, or to the home page.
  let callbackResult: Awaited<ReturnType<typeof wristbandAuth.callback>>;
  try {
    callbackResult = await wristbandAuth.callback(request, (_request, callbackData) => {
      return callbackData.returnUrl ?? '/';
    });
  } catch (error: unknown) {
    // For example, Wristband returned an error other than login_required, the callback URL was opened without the
    // expected query params, or the token exchange failed. Log the details server-side only.
    console.error(
      'Callback failed:',
      error instanceof WristbandError ? `${error.code}: ${error.errorDescription}` : error
    );
    return new Response('Login failed. Check the Worker logs for details, then try logging in again.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  // Certain edge cases may require you to redirect back to the Login Endpoint.
  if (callbackResult.type === 'redirect_required') {
    console.debug(callbackResult.reason); // <- Optional debugging info
    return callbackResult.response;
  }

  // Save all fields into the session, and add the session cookie to the redirect response.
  const { callbackData } = callbackResult;
  const session = await getRequestSession(request);
  session.fromCallback(callbackData, { email: callbackData.userinfo.email });
  return session.saveToResponse(callbackResult.response);
}

/**
 * Logout Endpoint
 */
export async function logoutEndpoint(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  // Revoke the refresh token and redirect to the Wristband Logout Endpoint.
  const session = await getRequestSession(request);
  let response: Response;
  try {
    response = await wristbandAuth.logout(request, {
      refreshToken: session.refreshToken,
      tenantCustomDomain: session.tenantCustomDomain,
      tenantName: session.tenantName,
    });
  } catch (error: unknown) {
    // For example, the Wristband configuration couldn't be loaded. Still sign the user out of this app.
    console.error('Logout failed:', error);
    response = new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'no-store' } });
  }

  // Always destroy the session (and the CSRF cookie).
  return session.destroyToResponse(response);
}

/**
 * Session Endpoint
 *
 * Data loaded upon app mount and stored in Wristband's react-client-auth SDK cache.
 * This API is the entrypoint for the React SPA. Returns 401 when there is no session, which makes the
 * react-client-auth SDK redirect to the Login Endpoint.
 */
export async function sessionEndpoint(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const { session, failureResponse } = await requireSession(request);
  if (failureResponse) {
    return failureResponse;
  }

  const { email, tenantName } = session;
  const sessionResponse = session.getSessionResponse({ email, tenantName });
  return session.saveToResponse(Response.json(sessionResponse));
}

/**
 * Token Endpoint
 *
 * Retrieves an access token and its expiration time to store in Wristband's react-client-auth SDK.
 * Calling Wristband's React SDK getToken() function calls this endpoint when there is no access token
 * present in the React SDK client-side cache. Expired access tokens are refreshed first.
 */
export async function tokenEndpoint(request: Request): Promise<Response> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const { session, failureResponse } = await requireSession(request);
  if (failureResponse) {
    return failureResponse;
  }

  const response = Response.json(session.getTokenResponse());
  return session.saveToResponse(response);
}
