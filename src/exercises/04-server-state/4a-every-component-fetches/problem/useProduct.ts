import { useEffect, useState } from 'react';
import { fetchProduct, type Product } from './api';

interface ProductState {
  product: Product | null;
  error: Error | null;
}

/** Loads one product by id. Used by every part of the product page. */
export function useProduct(productId: string): ProductState {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let ignore = false;
    fetchProduct(productId).then(
      (loaded) => {
        if (!ignore) setProduct(loaded);
      },
      (failure: Error) => {
        if (!ignore) setError(failure);
      },
    );
    return () => {
      ignore = true;
    };
  }, [productId]);

  return {
    product: product?.id === productId ? product : null,
    error,
  };
}
