/* WRISTBAND_TOUCHPOINT - AUTHENTICATION */

import { createWristbandAuth } from '@wristband/typescript-auth';
import { createWristbandJwtValidator } from '@wristband/typescript-jwt';
import { getSession, type SessionData, type SessionOptions } from '@wristband/typescript-session';

import { requireEnv } from './utils';

/**
 * Wristband authentication client for handling OAuth flows (login, callback, logout, token refresh).
 *
 * Secrets come from the Worker's `env` (loaded from `.dev.vars` locally). Creating the client does no I/O, so it is
 * safe at module scope.
 *
 * Auto-configuration is on (the default). The SDK fetches its configuration from Wristband on the first auth request,
 * and caches it until the Worker isolate is replaced. Each new isolate fetches it again. For a production deployment,
 * consider setting `autoConfigureEnabled: false` and providing the values manually, as the
 * `@wristband/typescript-auth` README recommends for serverless and edge runtimes.
 *
 * Don't use `await discoverWristbandAuth()` here: Workers don't allow fetch() in global scope, so the Worker would fail
 * to start (it only appears to work under `vite dev`, which evaluates the module during a request).
 */
export const wristbandAuth = createWristbandAuth({
  clientId: requireEnv('CLIENT_ID'),
  clientSecret: requireEnv('CLIENT_SECRET'),
  wristbandApplicationVanityDomain: requireEnv('APPLICATION_VANITY_DOMAIN'),
  scopes: ['openid', 'offline_access', 'email', 'profile', 'roles'],

  // IMPORTANT: Only for local development. Don't use in Production!
  dangerouslyDisableSecureCookies: true,

  // To turn off auto-configuration, uncomment these lines. The values must match your Wristband dashboard.
  // autoConfigureEnabled: false,
  // loginUrl: 'http://localhost:6001/api/auth/login',
  // redirectUri: 'http://localhost:6001/api/auth/callback',
});

/**
 * Wristband JWT validator for protecting APIs that receive an access token in the Authorization header.
 * Signing keys are fetched from the Wristband JWKS endpoint and cached in memory.
 */
export const wristbandJwtValidator = createWristbandJwtValidator({
  wristbandApplicationVanityDomain: requireEnv('APPLICATION_VANITY_DOMAIN'),
});

/**
 * Custom session data type for this application.
 * Extends the base SessionData from the Wristband session SDK with app-specific fields.
 */
interface MySessionData extends SessionData {
  email?: string;
}

/**
 * Session configuration used across all session management utilities.
 *
 * CSRF protection is off by default. When turned on, saving the session also sets a "CSRF-TOKEN" cookie. The React
 * SPA echoes it back in the "X-CSRF-TOKEN" header, and session-protected APIs compare the two.
 *
 * IMPORTANT: In production, use a strong secret from a Worker secret and set "secure: true".
 */
export const sessionOptions: SessionOptions = {
  secrets: 'dummy-value-463a-812c-0d8db87c0ec5c1',

  // IMPORTANT: Only for local development. Don't use in Production!
  secure: false,

  // To turn on CSRF protection, uncomment this line.
  // enableCsrfProtection: true,
};

/**
 * Reads the encrypted session cookie from a request. Returns an empty session when there is no valid cookie.
 * Cookies are written with `session.saveToResponse()` / `session.destroyToResponse()`.
 */
export function getRequestSession(request: Request) {
  return getSession<MySessionData>(request, sessionOptions);
}
