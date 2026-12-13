import { formatDate } from './format';
import { LoadingBlock } from './LoadingBlock';
import { useProduct } from './useProduct';
import styles from './Storefront.module.css';

export function ProductSpecs({ productId }: { productId: string }) {
  const { product } = useProduct(productId);
  return (
    <section className={styles.specs} aria-labelledby="product-specs-title">
      <h3 id="product-specs-title" className={styles.sectionTitle}>
        About this product
      </h3>
      {product ? (
        <>
          <p className={styles.description}>{product.description}</p>
          <dl className={styles.specList}>
            <dt>Brand</dt>
            <dd>{product.brand}</dd>
            <dt>Category</dt>
            <dd>{product.category}</dd>
            <dt>SKU</dt>
            <dd className={styles.mono}>{product.sku}</dd>
            <dt>Listed since</dt>
            <dd>{formatDate(product.createdAt)}</dd>
          </dl>
        </>
      ) : (
        <LoadingBlock lines={4} />
      )}
    </section>
  );
}
