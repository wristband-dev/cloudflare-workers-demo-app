import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), cloudflare()],
  // Port 6001 matches the Login URL and Redirect URI that the Wristband dashboard sets up for the demo app.
  server: { host: 'localhost', port: 6001, strictPort: true },
  preview: { host: 'localhost', port: 6001, strictPort: true },
});
