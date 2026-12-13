import { Suspense } from 'react';
import { Breadcrumb } from './Breadcrumb';
import { Gallery } from './Gallery';
import { LoadingBlock } from './LoadingBlock';
import { PriceBox } from './PriceBox';
import { ProductErrorBoundary } from './ProductErrorBoundary';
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
      {/* Keep: the checks go back to the list with the "All products" button. */}
      <button type="button" className={styles.backButton} onClick={onBack}>
        <span aria-hidden="true">←</span> All products
      </button>

      <ProductErrorBoundary>
        {/* One loading state for the whole page, shown only while the product is not in the cache. */}
        <Suspense fallback={<ProductPageSkeleton />}>
          <Breadcrumb productId={productId} />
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
        </Suspense>
      </ProductErrorBoundary>
    </div>
  );
}

function ProductPageSkeleton() {
  return (
    <div className={styles.detail}>
      <LoadingBlock lines={1} height={320} />
      <LoadingBlock lines={4} height={22} />
    </div>
  );
}
