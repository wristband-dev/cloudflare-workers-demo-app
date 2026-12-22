import { env } from 'cloudflare:workers';

/** Reads a Worker variable from `.dev.vars`, failing with setup instructions when it's missing or still a placeholder. */
export function requireEnv(name: 'APPLICATION_VANITY_DOMAIN' | 'CLIENT_ID' | 'CLIENT_SECRET'): string {
  const value = env[name] as string | undefined;
  if (!value || value === 'replace-me') {
    throw new Error(
      `Missing ${name}. Copy .dev.vars.example to .dev.vars, fill in the values from your Wristband application, and restart the dev server.`
    );
  }
  return value;
}
