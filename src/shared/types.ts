/**
 * Types shared by the Worker (server) and the React SPA (client).
 */

/**
 * Custom session metadata for the Wristband React Client Auth SDK, returned by the Session Endpoint.
 * The metadata is accessible via the `useWristbandSession()` hook in React components.
 *
 * @example
 * ```typescript
 * const { metadata } = useWristbandSession<MySessionMetadata>();
 * console.log(metadata.email); // Access custom email field
 * ```
 */
export type MySessionMetadata = {
  email: string;
  tenantName: string;
};

/**
 * Wristband tenant resource from the Wristband Tenant API.
 */
export type Tenant = {
  id: string;
  applicationId: string;
  vanityDomain: string;
  domainName: string;
  displayName: string;
  description: string;
  signupEnabled: boolean;
  status: string;
  publicMetadata: object;
  restrictedMetadata: object;
  metadata: {
    version: number;
    lastModifiedTime: string;
    creationTime: string;
    activationTime: string;
    deactivationTime: string;
  };
};

/**
 * Response data for the Hello World API routes.
 */
export type HelloWorldData = {
  message: string;
};
