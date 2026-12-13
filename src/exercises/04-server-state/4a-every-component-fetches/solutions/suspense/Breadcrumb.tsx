import { useProduct } from './useProduct';
import styles from './Storefront.module.css';

export function Breadcrumb({ productId }: { productId: string }) {
  const product = useProduct(productId);
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
      Products <span aria-hidden="true">›</span> {product.category} <span aria-hidden="true">›</span>{' '}
      <span aria-current="page">{product.name}</span>
    </nav>
  );
}
