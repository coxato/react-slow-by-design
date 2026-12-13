import { Breadcrumb } from './Breadcrumb';
import { Gallery } from './Gallery';
import { PriceBox } from './PriceBox';
import { ProductSpecs } from './ProductSpecs';
import { ProductSummary } from './ProductSummary';
import { StockStatus } from './StockStatus';
import styles from './Storefront.module.css';

interface ProductPageProps {
  productId: string;
  onBack: () => void;
}

export function ProductPage({ productId, onBack }: ProductPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        {/* Keep: the checks go back to the list with the "All products" button. */}
        <button type="button" className={styles.backButton} onClick={onBack}>
          <span aria-hidden="true">←</span> All products
        </button>
        <Breadcrumb productId={productId} />
      </div>

      <div className={styles.detail}>
        <Gallery productId={productId} />
        <div className={styles.buyColumn}>
          <ProductSummary productId={productId} />
          <div className={styles.buyBox}>
            <PriceBox productId={productId} />
            <StockStatus productId={productId} />
          </div>
        </div>
      </div>

      <ProductSpecs productId={productId} />
    </div>
  );
}
