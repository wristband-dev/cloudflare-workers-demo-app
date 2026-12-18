<div align="center">
  <a href="https://wristband.dev">
    <picture>
      <img src="https://assets.wristband.dev/images/email_branding_logo_v1.png" alt="Github" width="297" height="64">
    </picture>
  </a>
  <p align="center">
    Enterprise-ready auth that is secure by default, truly multi-tenant, and ungated for small businesses.
  </p>
  <p align="center">
    <b>
      <a href="https://wristband.dev">Website</a> •
      <a href="https://docs.wristband.dev">Documentation</a> •
      <a href="https://docs.wristband.dev/llms.txt">LLMs.txt</a>
    </b>
  </p>
</div>

<br/>

---

<br/>

# Wristband Multi-Tenant Demo App for Cloudflare Workers

This is a multi-tenant demo app that serves other companies as its customers. This repo utilizes the Backend Server integration pattern. A single Cloudflare Worker serves both the auth/API routes and a React single-page app (SPA) from Workers static assets. It demonstrates the following:

- How to set up Auth Endpoints to perform login and logout flows in a Worker
- How to create encrypted cookie-based application sessions with CSRF protection
- How to protect API routes (session cookie or access token) with a few lines of route protection in the Worker

The app runs locally with Vite and the Cloudflare Vite plugin, which runs the Worker in `workerd` (the Workers runtime). You only need a Wristband account: no Cloudflare account, no `wrangler login`, and nothing is deployed.

<br>
<hr />
<br>

## Getting Started

Prerequisites: Node.js 22.3 or later, and port `6001` free on your machine. You don't need a Cloudflare account: the Worker runs locally in `workerd`, the Workers runtime.

You can start up the demo application in a few simple steps.

### 1) Sign up for a Wristband account.

First thing is first: make sure you sign up for a Wristband account at [https://wristband.dev](https://wristband.dev).

### 2) Provision a demo application in the Wristband Dashboard.

After your Wristband account is set up, log in to the Wristband dashboard. Once you land on the home page of the dashboard, click the "Add Application" button. Make sure you choose the following options:

- Step 1: Try a Demo
- Step 2: Subject to Authenticate - Humans
- Step 3: Application Framework - Next.js (Pages Router)

The dashboard doesn't have a Cloudflare Workers option yet. This demo listens on the same port (`6001`) and uses the same Auth Endpoint paths as the Next.js demo app, so the Login URL (`http://localhost:6001/api/auth/login`) and Redirect URI (`http://localhost:6001/api/auth/callback`) that the dashboard sets up work as they are. After the app is created, the dashboard's instructions refer to the Next.js demo app's repository and a `.env` file; use this repository and the `.dev.vars` file from the next step instead.

You can also follow the [Demo App Guide](https://docs.wristband.dev/docs/setting-up-a-demo-app) for more information.

### 3) Apply your Wristband configuration values to the Worker configuration

After completing demo app creation, you will be prompted with values that you should use to create environment variables for the Worker. You should see:

- `APPLICATION_VANITY_DOMAIN`
- `CLIENT_ID`
- `CLIENT_SECRET`

Copy `.dev.vars.example` to `.dev.vars` in the root of this repository, then paste the copied values into it. Wrangler loads `.dev.vars` into the Worker's `env` when running locally. It is gitignored, so your secrets stay out of source control.

```bash
cp .dev.vars.example .dev.vars
```

### 4) Install dependencies

> [!WARNING]
> Make sure you are in the root directory of this repository.

Before attempting to run the application, run the following to install project dependencies:

```bash
npm install
```

### 5) Run the application

You can start the dev server on `localhost` with port `6001` by running the following:

```bash
npm run dev
```

This runs Vite with the [Cloudflare Vite plugin](https://developers.cloudflare.com/workers/vite-plugin/): the Worker runs in `workerd` (the Workers runtime) and the React SPA gets hot module replacement.

Open the app at [http://localhost:6001](http://localhost:6001).

> [!WARNING]
> Use `localhost`, not `127.0.0.1`. The Login URL and Redirect URI use `localhost`, and cookies set on one host aren't sent to the other, so logins started on `127.0.0.1` fail.

To debug the Worker, open `http://localhost:6001/__debug` for Chrome DevTools.

#### Troubleshooting

- **`Missing CLIENT_ID` (or another variable) on startup:** `.dev.vars` is missing or still has the `replace-me` values. Fill it in (step 3) and restart the dev server.
- **Type errors after `npm run cf-typegen`:** the generated `Env` type only includes the variables in `.dev.vars`, so create `.dev.vars` before running it.

#### Production mode (optional)

You can also build the app and run the production build locally in `workerd`, with the Wrangler config the build generates:

```bash
npm run preview
```

<br>
<hr />
<br>

## How to Interact with the Demo App

The Worker holds the client credentials, runs the full OAuth2 login flow with Wristband, issues the session cookie, refreshes expired access tokens, protects the API routes, and clears everything on logout. The React SPA uses react-client-auth to check the session and send signed-out users to login. Wristband hosts all onboarding pages, so the Worker simply redirects users there for signup and login.

### Signup Users

Now that the app is up and running, you can sign up your first customer on the Signup Page at the following location:

- `https://{application_vanity_domain}/signup`, where `{application_vanity_domain}` should be replaced with the value of the "Application Vanity Domain" value of the application (can be found in the Wristband Dashboard by clicking the Application Settings side menu of this app).

This signup page is hosted by Wristband. Completing the signup form will provision both a new tenant with the specified tenant name and a new user that is assigned to that tenant.

### Home Page

For reference, the home page of this app can be accessed at [http://localhost:6001/](http://localhost:6001/).

### Application-level Login (Tenant Discovery)

Users of the app can access the Application-level Login Page (Tenant Discovery Page) at the following location:

- `https://{application_vanity_domain}/login`, where `{application_vanity_domain}` should be replaced with the value of the "Application Vanity Domain" value of the demo application (can be found in the Wristband Dashboard by clicking the Application Settings side menu of this app).

This login page is hosted by Wristband. Here, the user will be prompted to enter their tenant's name for which they want to log in to. Successfully entering the tenant name will redirect the user to the tenant-level login page for their specific tenant.

Users also have the option here to execute the Forgot Tenant workflow and entering their email address in order to receive a list of all tenants that they belong to.

### Tenant-level Login

If users wish to directly access their Tenant-level Login Page without having to go through Tenant Discovery, they can do so at `http://localhost:6001/api/auth/login?tenant_name={tenant_name}`, where `{tenant_name}` should be replaced with the value of the desired tenant's name.

This login page is hosted by Wristband. Here, the user will be prompted to enter their credentials in order to login to the application.

<br>

## How the Worker Is Organized

The Worker is a plain `fetch` handler with a small route map (`src/worker/index.ts`), with no router framework. Static assets are served by Workers static assets; only `/api/*` reaches the Worker (`assets.run_worker_first` in `wrangler.jsonc`).

| Route | Protection | Description |
| --- | --- | --- |
| `GET /api/auth/login` | None | Redirects to the Wristband Authorize Endpoint. |
| `GET /api/auth/callback` | None | Completes login, creates the session, and redirects to the return URL or home page. |
| `GET /api/auth/logout` | None | Revokes the refresh token, destroys the session, and redirects to the Wristband Logout Endpoint. |
| `GET /api/auth/session` | Session | Session data for the React SPA (401 when logged out). |
| `GET /api/auth/token` | Session | Access token for the React SPA. |
| `POST /api/v1/hello-with-cookie` | Session + CSRF token | Demo API called with the session cookie. |
| `POST /api/v1/hello-with-token` | Access token (JWT) | Demo API called with a Bearer token. |
| `GET /api/v1/tenant` | Session | Calls the Wristband Tenant API with the session's access token. Used by the `/server` page. |

The SPA pages (`/` and `/server`) are static assets. react-client-auth calls the Session Endpoint on load and sends signed-out users to login.

Session-protected routes refresh expired access tokens and re-save the session cookie (rolling expiration).

> [!WARNING]
> The session secret, `dangerouslyDisableSecureCookies: true`, and `secure: false` in `src/worker/wristband.ts` are for local development over `http://localhost` only. Use a strong secret stored as a Worker secret and secure cookies in production.

<br>

## Wristband Code Touchpoints

Within the demo app code base, you can search in your IDE of choice for the text `WRISTBAND_TOUCHPOINT`. This will show the various places in both the React frontend code and Worker code where Wristband is involved.

<br>

## Wristband TypeScript SDKs

This demo app uses the following SDKs in the Worker. All of them use only Web Standard APIs, so the Worker needs no `nodejs_compat` flag.

- [@wristband/typescript-auth](https://github.com/wristband-dev/typescript-auth): login, callback, logout, and token refresh.
- [@wristband/typescript-session](https://github.com/wristband-dev/typescript-session): encrypted cookie-based sessions and CSRF tokens.
- [@wristband/typescript-jwt](https://github.com/wristband-dev/typescript-jwt): access token (JWT) validation.

<br>

## Wristband React Client Auth SDK

This demo app is leveraging the [Wristband react-client-auth SDK](https://github.com/wristband-dev/react-client-auth) for any authenticated session interaction in the React frontend. Refer to that GitHub repository for more information.

<br/>

## Questions

Reach out to the Wristband team at <support@wristband.dev> for any questions regarding this demo app.

<br/>
