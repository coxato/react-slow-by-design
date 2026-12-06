import { Badge } from '@shared/ui';
import { formatNumber } from './format';

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <Badge tone="danger">Out of stock</Badge>;
  if (stock < 10) return <Badge tone="warning">Low · {stock}</Badge>;
  return <Badge tone="success">In stock · {formatNumber(stock)}</Badge>;
}
