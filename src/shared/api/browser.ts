import type { AnyHandler } from 'msw';
import { getAllHandlers } from './allHandlers';
import { setMockApiMode } from './mode';

/**
 * Starts the fake API in the browser. The worker URL and scope follow the
 * app's base path, so it also works on GitHub Pages.
 */
export async function startMockApi(): Promise<void> {
  const handlers = getAllHandlers();
  try {
    const { setupWorker } = await import('msw/browser');
    await setupWorker(...handlers).start({
      serviceWorker: {
        url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
        options: { scope: import.meta.env.BASE_URL },
      },
      onUnhandledFrame: 'bypass',
      quiet: true,
    });
    setMockApiMode('service-worker');
  } catch (error) {
    console.info(
      '[React Slow by Design] The fake API could not use a service worker here, so it runs inside the page instead. ' +
        'Everything works, but DevTools → Network will not list its requests (the HUD still does). ' +
        'Opening the app in its own browser tab usually fixes it.',
      error,
    );
    await startInPageMocking(handlers);
    setMockApiMode('in-page');
  }
}

/** MSW's "fallback mode", started by hand: intercept fetch and XHR in the page. */
async function startInPageMocking(handlers: AnyHandler[]): Promise<void> {
  const [{ defineNetwork, InterceptorSource }, { FetchInterceptor }, { XMLHttpRequestInterceptor }] = await Promise.all([
    import('msw/experimental'),
    import('@mswjs/interceptors/fetch'),
    import('@mswjs/interceptors/XMLHttpRequest'),
  ]);
  const network = defineNetwork({
    sources: [new InterceptorSource({ interceptors: [new FetchInterceptor(), new XMLHttpRequestInterceptor()] })],
    handlers,
    onUnhandledFrame: 'bypass',
    context: { quiet: true },
  });
  await network.enable();
}
