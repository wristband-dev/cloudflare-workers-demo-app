import { useState } from 'react';
import { isAxiosError } from 'axios';
import { redirectToLogin, useWristbandSession } from '@wristband/react-client-auth';

import type { HelloWorldData, MySessionMetadata } from '../../shared/types';
import frontendApiClient from '../api/frontend-api-client';
import { ResponseBox } from './response-box';
import { TestHelloButton } from './test-hello-button';

export function CookieTestForm() {
  const [isHelloWorldLoading, setIsHelloWorldLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

  /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
  const { metadata } = useWristbandSession<MySessionMetadata>();
  const { tenantName } = metadata;

  const sayHelloWithCookie = async () => {
    setIsHelloWorldLoading(true);

    try {
      const response = await frontendApiClient.post<HelloWorldData>('/api/v1/hello-with-cookie', { message: 'Hello' });
      setMessage(response.data.message);
    } catch (error) {
      console.error(error);

      /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
      if (isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) {
        redirectToLogin('/api/auth/login', { tenantName });
        window.alert('Authentication required.');
      } else {
        window.alert(`Error: ${String(error)}`);
      }
    } finally {
      setIsHelloWorldLoading(false);
    }
  };

  return (
    <>
      <h2 className="font-bold text-md mb-1">Using Session Cookie From Browser</h2>
      <p className="my-2">
        When the button below is clicked, the browser automatically sends the session cookie in the request to the API
        route. The Worker validates the session before allowing access. When CSRF protection is on, the request also
        sends the CSRF token in the X-CSRF-TOKEN header, and the Worker validates it too.
      </p>
      <TestHelloButton clicked={sayHelloWithCookie} isLoading={isHelloWorldLoading} />
      {message && <ResponseBox message={message} />}
    </>
  );
}
