import { LoadingBlock } from './LoadingBlock';
import { useProduct } from './useProduct';
import styles from './Storefront.module.css';

export function ProductSummary({ productId }: { productId: string }) {
  const { product, error } = useProduct(productId);
  if (error) return <p role="alert">Could not load this product.</p>;
  if (!product) return <LoadingBlock lines={3} height={18} />;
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
