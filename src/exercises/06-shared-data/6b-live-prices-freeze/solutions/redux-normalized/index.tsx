import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { createPriceStream } from '@shared/api';
import { MarketBoard } from './MarketBoard';
import { makeStore } from './store';

// Keep: the app and the checks load the exercise from this default export.
export default function LiveMarkets() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } } }),
  );
  // One store per mount, like the query client: a fresh board every time the exercise starts.
  const [store] = useState(makeStore);
  // Keep: the checks compare every row with this stream's latest prices.
  const [stream] = useState(() => createPriceStream());
  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <MarketBoard stream={stream} />
      </Provider>
    </QueryClientProvider>
  );
}
