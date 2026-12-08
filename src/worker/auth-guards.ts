import {
  CSRF_TOKEN_HEADER_NAME,
  getRequestSession,
  type MySession,
  wristbandAuth,
  wristbandJwtValidator,
} from './wristband';

/**
 * Hand-written route protection. This replaces the Next.js auth middleware/proxy from the Next.js demo app:
 * `@wristband/typescript-auth` only provides the auth flows, so the Worker checks the session or access token itself.
 */

/** Result of an auth check: either the authenticated session, or the response to return instead. */
export type SessionAuthResult = { session: MySession; failure?: never } | { session?: never; failure: Response };

/**
 * Authenticates a request with the session cookie (the SESSION strategy).
 *
 * - Fails with 401 when there is no authenticated session or an expired access token can't be refreshed.
 * - With `requireCsrf`, fails with 403 when the "X-CSRF-TOKEN" header doesn't match the session's CSRF token.
 * - Refreshes the access token when it has expired. Callers must save the session to their response with
 *   `session.saveToResponse()`, which persists refreshed tokens and extends the session ("rolling" expiration).
 */
export async function requireSession(
  request: Request,
  { requireCsrf }: { requireCsrf: boolean }
): Promise<SessionAuthResult> {
  const session = await getRequestSession(request);

  if (!session.isAuthenticated) {
    return { failure: unauthorized() };
  }

  /* WRISTBAND_TOUCHPOINT - CSRF */
  if (requireCsrf && (!session.csrfToken || request.headers.get(CSRF_TOKEN_HEADER_NAME) !== session.csrfToken)) {
    return { failure: Response.json({ error: 'Forbidden' }, { status: 403 }) };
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
      return { failure: unauthorized() };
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

function unauthorized(): Response {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}
