import { Skeleton } from '@shared/ui';
import styles from './Storefront.module.css';

interface LoadingBlockProps {
  lines?: number;
  height?: number;
}

export function LoadingBlock({ lines = 2, height = 14 }: LoadingBlockProps) {
  return (
    // Keep: the checks count elements with data-testid="loading" on the product page.
    <div data-testid="loading" aria-busy="true" aria-label="Loading" className={styles.loadingBlock}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} height={height} width={index === lines - 1 && lines > 1 ? '60%' : '100%'} />
      ))}
    </div>
  );
}
