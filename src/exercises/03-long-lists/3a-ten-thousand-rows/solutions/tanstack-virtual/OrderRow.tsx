import type { CSSProperties } from 'react';
import type { Order } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { Badge, type BadgeTone } from '@shared/ui';
import { formatDate, formatMoney } from './format';
import styles from './OrdersPage.module.css';

const STATUS_TONE: Record<Order['status'], BadgeTone> = {
  pending: 'warning',
  paid: 'info',
  shipped: 'accent',
  delivered: 'success',
  refunded: 'danger',
};

interface OrderRowProps {
  order: Order;
  /** Position in the sorted list (0-based). */
  index: number;
  /** Absolute position inside the scroll area. */
  style: CSSProperties;
}

export function OrderRow({ order, index, style }: OrderRowProps) {
  // Keep: the HUD counts this component's renders.
  useRenderTracker('OrderRow');
  return (
    // Keep: the checks find rows by data-testid and data-index.
    <div role="row" aria-rowindex={index + 2} data-testid="order-row" data-index={index} className={styles.row} style={style}>
      <div role="cell" className={styles.mono}>
        #{order.number}
      </div>
      <div role="cell">{formatDate(order.createdAt)}</div>
      <div role="cell" className={styles.customer}>
        <span>{order.customer}</span>
        <span className={styles.email}>{order.email}</span>
      </div>
      <div role="cell" className={styles.truncate}>
        {order.country}
      </div>
      <div role="cell">
        <Badge tone={STATUS_TONE[order.status]}>{order.status}</Badge>
      </div>
      <div role="cell" className={styles.right}>
        {order.items}
      </div>
      {/* Keep: the checks read the total here. */}
      <div role="cell" className={styles.right} data-testid="order-total">
        {formatMoney(order.total)}
      </div>
    </div>
  );
}
