import { useState } from 'react';
import { Button } from '@shared/ui';
import { formatPrice } from './format';
import { LoadingBlock } from './LoadingBlock';
import { useProduct } from './useProduct';
import styles from './Storefront.module.css';

export function PriceBox({ productId }: { productId: string }) {
  const { product } = useProduct(productId);
  const [inCart, setInCart] = useState(false);

  if (!product) return <LoadingBlock lines={2} height={22} />;
  return (
    <div className={styles.priceBox}>
      <p className={styles.price}>{formatPrice(product.price)}</p>
      <Button variant="primary" disabled={product.stock === 0 || inCart} onClick={() => setInCart(true)}>
        {inCart ? 'In your cart ✓' : 'Add to cart'}
      </Button>
    </div>
  );
}
