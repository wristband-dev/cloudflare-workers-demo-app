import { env } from 'cloudflare:workers';
import { createWristbandAuth } from '@wristband/typescript-auth';
import { createWristbandJwtValidator } from '@wristband/typescript-jwt';
import { getSession, type SessionData, type SessionOptions } from '@wristband/typescript-session';

/* WRISTBAND_TOUCHPOINT - AUTHENTICATION */

/**
 * Wristband authentication client for handling OAuth flows (login, callback, logout, token refresh).
 *
 * Secrets come from the Worker's `env` (loaded from `.dev.vars` locally). Creating the client does no I/O, so it is
 * safe at module scope. With auto-configuration (the default), the Login URL and Redirect URI are fetched from
 * Wristband on the first auth request and cached for the lifetime of the Worker isolate.
 *
 * Don't use `await discoverWristbandAuth()` here: Workers don't allow fetch() in global scope, so the Worker would fail
 * to start (it only appears to work under `vite dev`, which evaluates the module during a request).
 */
export const wristbandAuth = createWristbandAuth({
  clientId: requireEnv('CLIENT_ID'),
  clientSecret: requireEnv('CLIENT_SECRET'),
  wristbandApplicationVanityDomain: requireEnv('APPLICATION_VANITY_DOMAIN'),
  scopes: ['openid', 'offline_access', 'email', 'profile', 'roles'],
  dangerouslyDisableSecureCookies: true, // IMPORTANT: Only for local development. Don't use in Production!
});

/* WRISTBAND_TOUCHPOINT - AUTHENTICATION */

/**
 * Wristband JWT validator for protecting APIs that receive an access token in the Authorization header.
 * Signing keys are fetched from the Wristband JWKS endpoint and cached in memory.
 */
export const wristbandJwtValidator = createWristbandJwtValidator({
  wristbandApplicationVanityDomain: requireEnv('APPLICATION_VANITY_DOMAIN'),
});

/* WRISTBAND_TOUCHPOINT - AUTHENTICATION */

/**
 * Custom session data type for this application.
 * Extends the base SessionData from the Wristband session SDK with app-specific fields.
 */
export interface MySessionData extends SessionData {
  email?: string;
}

/**
 * Session configuration used across all session management utilities.
 *
 * CSRF protection is enabled: saving the session also sets a "CSRF-TOKEN" cookie that the React SPA echoes back in
 * the "X-CSRF-TOKEN" header, and protected session-based APIs compare the two.
 *
 * IMPORTANT: In production, use a strong secret from a Worker secret and set "secure: true".
 */
export const sessionOptions: SessionOptions = {
  secrets: 'dummy-value-463a-812c-0d8db87c0ec5c1',
  secure: false, // IMPORTANT: Only for local development. Don't use in Production!
  enableCsrfProtection: true,
};

/** The header the React SPA sends the CSRF token in (see src/client/api/frontend-api-client.ts). */
export const CSRF_TOKEN_HEADER_NAME = 'X-CSRF-TOKEN';

/**
 * Reads the encrypted session cookie from a request. Returns an empty session when there is no valid cookie.
 * Cookies are written with `session.saveToResponse()` / `session.destroyToResponse()`.
 */
export function getRequestSession(request: Request) {
  return getSession<MySessionData>(request, sessionOptions);
}

export type MySession = Awaited<ReturnType<typeof getRequestSession>>;

/** Reads a Worker variable from `.dev.vars`, failing with setup instructions when it's missing or still a placeholder. */
function requireEnv(name: 'APPLICATION_VANITY_DOMAIN' | 'CLIENT_ID' | 'CLIENT_SECRET'): string {
  const value = env[name] as string | undefined;
  if (!value || value === 'replace-me') {
    throw new Error(
      `Missing ${name}. Copy .dev.vars.example to .dev.vars, fill in the values from your Wristband application, and restart the dev server.`
    );
  }
  return value;
}
