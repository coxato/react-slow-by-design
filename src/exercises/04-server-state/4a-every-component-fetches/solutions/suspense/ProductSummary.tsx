import { useProduct } from './useProduct';
import styles from './Storefront.module.css';

export function ProductSummary({ productId }: { productId: string }) {
  const product = useProduct(productId);
  return (
    <div>
      <p className={styles.brand}>{product.brand}</p>
      <h2 className={styles.productName}>{product.name}</h2>
      <p className={styles.rating}>
        <span aria-hidden="true">★</span> {product.rating.toFixed(1)}{' '}
        <span className={styles.muted}>· {product.reviewCount.toLocaleString('en-US')} reviews</span>
      </p>
    </div>
  );
}
