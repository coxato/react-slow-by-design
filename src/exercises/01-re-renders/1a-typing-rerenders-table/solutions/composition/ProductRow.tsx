import type { Product } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { tableStyles } from '@shared/ui';
import { formatDate, formatPrice } from './format';
import { Sparkline } from './Sparkline';
import { StockBadge } from './StockBadge';
import styles from './ProductsPage.module.css';

export function ProductRow({ product }: { product: Product }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('ProductRow');
  return (
    // Keep: the checks find rows by this data-testid.
    <tr data-testid="product-row">
      <td>
        <span className={styles.productName}>{product.name}</span>
        <span className={styles.sku}>{product.sku}</span>
      </td>
      <td>{product.category}</td>
      <td className={tableStyles.numeric}>{formatPrice(product.price)}</td>
      <td>
        <StockBadge stock={product.stock} />
      </td>
      <td className={tableStyles.numeric}>{product.rating > 0 ? `★ ${product.rating.toFixed(1)}` : '–'}</td>
      <td>
        <Sparkline values={product.salesHistory} />
      </td>
      <td>{formatDate(product.createdAt)}</td>
    </tr>
  );
}
