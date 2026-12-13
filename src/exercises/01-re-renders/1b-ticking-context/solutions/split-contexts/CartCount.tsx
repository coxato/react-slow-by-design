import { useCartCount } from './AppContext';
import styles from './Shop.module.css';

/** Reads the count in a small component of its own, so adding to the cart re-renders only this. */
export function CartCount() {
  const cartCount = useCartCount();
  return (
    <span className={styles.cart}>
      <span aria-hidden="true">🛒</span> Cart
      {/* Keep: the checks read the number of items in the cart from data-testid="cart-count". */}
      <span data-testid="cart-count" className={styles.badge}>
        {cartCount}
      </span>
    </span>
  );
}
