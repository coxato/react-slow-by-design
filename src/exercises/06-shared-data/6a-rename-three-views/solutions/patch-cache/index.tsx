import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { PeoplePage } from './PeoplePage';

// Keep: the app and the checks load the exercise from this default export.
export default function TeamDirectory() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // People data rarely changes: keep it for 5 minutes instead of refetching on every visit.
          queries: { staleTime: 5 * 60_000, refetchOnWindowFocus: false, retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <PeoplePage />
    </QueryClientProvider>
  );
}
