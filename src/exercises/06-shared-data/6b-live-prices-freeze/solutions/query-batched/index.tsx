import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { createPriceStream } from '@shared/api';
import { MarketBoard } from './MarketBoard';

// Keep: the app and the checks load the exercise from this default export.
export default function LiveMarkets() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } } }),
  );
  // Keep: the checks compare every row with this stream's latest prices.
  const [stream] = useState(() => createPriceStream());
  return (
    <QueryClientProvider client={queryClient}>
      <MarketBoard stream={stream} />
    </QueryClientProvider>
  );
}
