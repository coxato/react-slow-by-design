import { getAllHandlers } from './allHandlers';

/**
 * Starts the fake API in the browser (MSW service worker). The worker URL and
 * scope follow the app's base path, so it also works on GitHub Pages.
 */
export async function startMockApi(): Promise<void> {
  const { setupWorker } = await import('msw/browser');
  const worker = setupWorker(...getAllHandlers());
  await worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
      options: { scope: import.meta.env.BASE_URL },
    },
    onUnhandledFrame: 'bypass',
    quiet: true,
  });
}
