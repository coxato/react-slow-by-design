import { useQuery } from '@tanstack/react-query';
import { Spinner } from '@shared/ui';
import { fetchFeaturedProducts } from './api';
import { formatPrice } from './format';
import { ProductArt } from './ProductArt';
import styles from './Storefront.module.css';

interface ProductListProps {
  onOpen: (productId: string) => void;
}

export function ProductList({ onOpen }: ProductListProps) {
  const featured = useQuery({ queryKey: ['products', 'featured'], queryFn: fetchFeaturedProducts });

  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Featured products</h2>
        <p className={styles.subtitle}>Pick a product to see its details.</p>
      </header>

      {featured.isPending ? (
        <div className={styles.center}>
          <Spinner size="large" label="Loading products" />
        </div>
      ) : featured.isError ? (
        <p role="alert">Could not load products.</p>
      ) : (
        <ul className={styles.grid}>
          {featured.data.items.map((product) => (
            <li key={product.id}>
              {/* Keep: the checks open a product through data-testid="product-card" and data-product-id. */}
              <button type="button" className={styles.card} data-testid="product-card" data-product-id={product.id} onClick={() => onOpen(product.id)}>
                <ProductArt category={product.category} />
                <span className={styles.cardCategory}>{product.category}</span>
                <span className={styles.cardName}>{product.name}</span>
                <span className={styles.cardFooter}>
                  <span className={styles.cardPrice}>{formatPrice(product.price)}</span>
                  <span className={styles.cardLink} aria-hidden="true">
                    View details →
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
