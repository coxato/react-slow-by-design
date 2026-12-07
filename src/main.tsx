// First import on purpose: React must find the render-highlight hook when it starts.
import '@shared/hud/highlight/install';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { startMockApi } from '@shared/api/browser';
import { mountHud } from '@shared/hud/mountHud';
import { App } from './app/App';
import '@shared/styles/global.css';

// No <StrictMode>: it renders twice in development on purpose, which would
// double every render count the exercises measure. See the README FAQ.

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

async function bootstrap() {
  await startMockApi();
  const container = document.getElementById('root');
  if (!container) throw new Error('Missing #root element');
  createRoot(container).render(
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>,
  );
  mountHud();
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  document.body.textContent = `The app could not start: ${error instanceof Error ? error.message : String(error)}`;
});
