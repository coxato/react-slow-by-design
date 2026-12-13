import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Storefront } from './Storefront';

// Keep: the app and the checks load the exercise from this default export.
export default function ProductCatalog() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <Storefront />
    </QueryClientProvider>
  );
}
