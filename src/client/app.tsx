import { WristbandAuthProvider } from '@wristband/react-client-auth';

import type { MySessionMetadata } from '../shared/types';
import { RootLayout } from './components';
import { HomePage } from './pages/home-page';
import { ServerPage } from './pages/server-page';

/**
 * The SPA has two pages. WristbandAuthProvider checks the session on load and sends signed-out users to login.
 */
function CurrentPage() {
  return window.location.pathname === '/server' ? <ServerPage /> : <HomePage />;
}

export function App() {
  return (
    /* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
    <WristbandAuthProvider<MySessionMetadata>
      loginUrl="/api/auth/login"
      sessionUrl="/api/auth/session"
      tokenUrl="/api/auth/token"
    >
      <RootLayout>
        <CurrentPage />
      </RootLayout>
    </WristbandAuthProvider>
  );
}
