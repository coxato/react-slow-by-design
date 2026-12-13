import { RUN_EVENT, STOP_EVENT, UPDATE_EVENT, type RunUpdate } from './protocol';

/** How the dialog reaches the dev server. Tests pass a fake one. */
export interface ChecksTransport {
  run(id: string): void;
  stop(): void;
  subscribe(listener: (update: RunUpdate) => void): () => void;
  /** Called when the page loses its connection to the dev server. */
  onDisconnect(listener: () => void): () => void;
}

/** Vite's hot-reload WebSocket. Only in `npm run dev`: null in builds (the online demo) and tests. */
function createHotTransport(): ChecksTransport | null {
  const hot = import.meta.hot;
  if (!hot) return null;
  return {
    run: (id) => hot.send(RUN_EVENT, { id }),
    stop: () => hot.send(STOP_EVENT, {}),
    subscribe(listener) {
      const handler = (update: RunUpdate) => listener(update);
      hot.on(UPDATE_EVENT, handler);
      return () => hot.off(UPDATE_EVENT, handler);
    },
    onDisconnect(listener) {
      hot.on('vite:ws:disconnect', listener);
      return () => hot.off('vite:ws:disconnect', listener);
    },
  };
}

export const hotTransport = createHotTransport();
