import type { CSSProperties } from 'react';
import type { Product } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import type { Theme } from './AppContext';
import { categoryArt, formatPrice } from './format';
import styles from './Shop.module.css';

interface ProductCardProps {
  product: Product;
  theme: Theme;
  onAdd: () => void;
}

export function ProductCard({ product, theme, onAdd }: ProductCardProps) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('ProductCard');
  const { emoji, hue } = categoryArt(product.category);
  return (
    // Keep: the checks read the theme of each card from data-testid="product-card" and data-theme.
    <article data-testid="product-card" data-theme={theme} className={styles.card}>
      <div className={styles.art} style={{ '--hue': hue } as CSSProperties} aria-hidden="true">
        {emoji}
      </div>
      <h3 className={styles.cardName}>{product.name}</h3>
      <p className={styles.cardMeta}>
        {product.brand} · ★ {product.rating.toFixed(1)}
      </p>
      <div className={styles.cardBottom}>
        <span className={styles.price}>{formatPrice(product.price)}</span>
        {/* Keep: the checks add to the cart with the button named "Add <product name> to cart". */}
        <button type="button" className={styles.addButton} aria-label={`Add ${product.name} to cart`} onClick={onAdd}>
          Add to cart
        </button>
      </div>
    </article>
  );
}
