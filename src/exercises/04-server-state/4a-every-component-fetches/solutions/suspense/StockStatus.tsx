import { Badge } from '@shared/ui';
import { useProduct } from './useProduct';

export function StockStatus({ productId }: { productId: string }) {
  const product = useProduct(productId);
  if (product.stock === 0) return <Badge tone="danger">Out of stock</Badge>;
  if (product.stock < 10) return <Badge tone="warning">Only {product.stock} left</Badge>;
  return <Badge tone="success">In stock · ships tomorrow</Badge>;
}
