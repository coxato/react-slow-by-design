import { useState } from 'react';
import { ProductList } from './ProductList';
import { ProductPage } from './ProductPage';

export function Storefront() {
  const [openProductId, setOpenProductId] = useState<string | null>(null);

  if (openProductId) {
    return <ProductPage productId={openProductId} onBack={() => setOpenProductId(null)} />;
  }
  return <ProductList onOpen={setOpenProductId} />;
}
