import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { redirectToLogin, useWristbandAuth, useWristbandSession } from '@wristband/react-client-auth';

import type { MySessionMetadata, Tenant } from '../../shared/types';
import frontendApiClient from '../api/frontend-api-client';
import { ResponseBox } from '../components';

export function ServerPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [error, setError] = useState<string>('');

  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const { isAuthenticated } = useWristbandAuth();
  const { metadata } = useWristbandSession<MySessionMetadata>();
  const { email, tenantName } = metadata;

  useEffect(() => {
    // Wait for the session check, so signed-out users go to login instead of calling the API.
    if (!isAuthenticated) {
      return;
    }

    frontendApiClient
      .get<Tenant>('/api/v1/tenant')
      .then((response) => setTenant(response.data))
      .catch((err: unknown) => {
        console.error(err);

        /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
        if (isAxiosError(err) && err.response?.status === 401) {
          redirectToLogin('/api/auth/login', { tenantName });
        } else if (isAxiosError(err) && err.response?.status === 403) {
          setError(
            "Your role doesn't have permission to read the tenant. Check its permissions in the Wristband Dashboard."
          );
        } else {
          setError('Failed to load tenant information.');
        }
      });
  }, [isAuthenticated, tenantName]);

  return (
    <section>
      <div className="mt-8 mb-4 mx-auto">
        <h1 className="text-2xl font-bold underline">Server-Side API Call</h1>
        <p className="mt-8 mx-auto">
          This page calls a protected API route on the Worker, which uses the access token from the session to fetch the
          tenant from the Wristband Tenant API.
        </p>
      </div>
      <div className="my-8 mx-auto">
        <ResponseBox title="Current User:" message={email || 'Unauthenticated'} />
      </div>
      <hr className="my-8 border border-pink" />
      <div className="my-8 mx-auto text-left">
        <ResponseBox
          title="Tenant Information:"
          message={error || (tenant ? JSON.stringify(tenant, null, 2) : 'Loading...')}
        />
      </div>
    </section>
  );
}
