import { useState } from 'react';
import { LoadingBlock } from './LoadingBlock';
import { ProductArt } from './ProductArt';
import { useProduct } from './useProduct';
import styles from './Storefront.module.css';

const PICTURES = [0, 1, 2];

export function Gallery({ productId }: { productId: string }) {
  const { product } = useProduct(productId);
  const [selected, setSelected] = useState(0);

  if (!product) return <LoadingBlock lines={1} height={320} />;
  return (
    <section aria-label="Product pictures" className={styles.gallery}>
      <ProductArt category={product.category} variant={selected} size="large" />
      <div className={styles.thumbs}>
        {PICTURES.map((picture) => (
          <button
            key={picture}
            type="button"
            className={styles.thumb}
            aria-label={`Show picture ${picture + 1}`}
            aria-pressed={picture === selected}
            onClick={() => setSelected(picture)}
          >
            <ProductArt category={product.category} variant={picture} />
          </button>
        ))}
      </div>
    </section>
  );
}
