import { getProducts } from '@shared/data';
import { useCartActions, useTheme } from './AppContext';
import { ProductCard } from './ProductCard';
import styles from './Shop.module.css';

const products = getProducts().slice(0, 300);

export function ProductGrid() {
  const { theme } = useTheme();
  const { addToCart } = useCartActions();
  return (
    <main className={styles.main}>
      <h2 className={styles.title}>Today's picks</h2>
      <ul className={styles.grid}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} theme={theme} onAdd={addToCart} />
          </li>
        ))}
      </ul>
    </main>
  );
}
