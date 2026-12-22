/**
 * Route protection. `@wristband/typescript-auth` provides the auth flows (login, callback, logout, token refresh),
 * so the Worker checks the session cookie or access token itself.
 */
import { WristbandError } from '@wristband/typescript-auth';

import { getRequestSession, sessionOptions, wristbandAuth, wristbandJwtValidator } from './wristband';
import { forbidden, serviceUnavailable, unauthorized } from './responses';

/** The header the React SPA sends the CSRF token in (see src/client/api/frontend-api-client.ts). */
const CSRF_TOKEN_HEADER_NAME = 'X-CSRF-TOKEN';

type MySession = Awaited<ReturnType<typeof getRequestSession>>;

/** Result of an auth check: either the authenticated session, or the response to return instead. */
export type SessionAuthResult =
  { session: MySession; failureResponse?: never } | { session?: never; failureResponse: Response };

/**
 * Authenticates a request with the session cookie (the SESSION strategy).
 *
 * - Fails with 401 when there is no authenticated session, or when Wristband rejects the refresh token.
 * - Fails with 503 when Wristband can't be reached to refresh, so an outage doesn't log users out.
 * - When `enableCsrfProtection` is on in the session options, fails with 403 when the "X-CSRF-TOKEN" header doesn't
 *   match the session's CSRF token.
 * - Refreshes the access token when it has expired. Callers must save the session to their response with
 *   `session.saveToResponse()`, which persists refreshed tokens and extends the session ("rolling" expiration).
 */
export async function requireSession(request: Request): Promise<SessionAuthResult> {
  const session = await getRequestSession(request);

  if (!session.isAuthenticated) {
    return { failureResponse: unauthorized() };
  }

  /* WRISTBAND_TOUCHPOINT - CSRF */
  if (
    sessionOptions.enableCsrfProtection &&
    !(await isValidCsrfToken(request.headers.get(CSRF_TOKEN_HEADER_NAME), session.csrfToken))
  ) {
    return { failureResponse: forbidden() };
  }

  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  if (session.refreshToken && session.expiresAt !== undefined) {
    try {
      const tokenData = await wristbandAuth.refreshTokenIfExpired(session.refreshToken, session.expiresAt);
      if (tokenData) {
        session.accessToken = tokenData.accessToken;
        session.refreshToken = tokenData.refreshToken;
        session.expiresAt = tokenData.expiresAt;
      }
    } catch (error: unknown) {
      console.error('Token refresh failed:', error);
      if (error instanceof WristbandError && error.code === 'invalid_refresh_token') {
        return { failureResponse: unauthorized() };
      }
      return { failureResponse: serviceUnavailable() };
    }
  }

  return { session };
}

/**
 * Authenticates a request with a Wristband access token in the Authorization header (the JWT strategy).
 * Returns a 401 response when the token is missing or invalid, otherwise `null`.
 */
export async function requireJwt(request: Request): Promise<Response | null> {
  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  try {
    const token = wristbandJwtValidator.extractBearerToken(request.headers.get('Authorization') ?? '');
    const result = await wristbandJwtValidator.validate(token);
    return result.isValid ? null : unauthorized();
  } catch {
    // extractBearerToken() throws when the header is missing or malformed.
    return unauthorized();
  }
}

/**
 * Compares the CSRF header with the session's token in constant time. Hashing both values first gives them equal
 * lengths, which `crypto.subtle.timingSafeEqual()` (built into Workers) requires.
 */
async function isValidCsrfToken(headerToken: string | null, sessionToken: string | undefined): Promise<boolean> {
  if (!headerToken || !sessionToken) {
    return false;
  }
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(headerToken)),
    crypto.subtle.digest('SHA-256', encoder.encode(sessionToken)),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}
