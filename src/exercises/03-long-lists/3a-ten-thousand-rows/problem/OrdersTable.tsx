import type { Order } from '@shared/data';
import { COLUMNS } from './columns';
import { OrderRow } from './OrderRow';
import type { SortKey, SortState } from './sort';
import styles from './OrdersPage.module.css';

interface OrdersTableProps {
  orders: Order[];
  sort: SortState;
  onSort: (key: SortKey) => void;
}

export function OrdersTable({ orders, sort, onSort }: OrdersTableProps) {
  return (
    <div role="table" aria-label="Orders" aria-rowcount={orders.length} className={styles.table}>
      <div role="rowgroup">
        <div role="row" className={styles.headerRow}>
          {COLUMNS.map((column) => (
            <div
              key={column.key}
              role="columnheader"
              aria-sort={sort.key === column.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
              className={column.align === 'right' ? styles.right : undefined}
            >
              <button type="button" className={styles.sortButton} onClick={() => onSort(column.key)}>
                {column.label}
                {sort.key === column.key ? (
                  <span aria-hidden="true">{sort.direction === 'asc' ? ' ↑' : ' ↓'}</span>
                ) : (
                  <span aria-hidden="true" className={styles.sortHint}>
                    {' ↕'}
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
      {/* Keep: the checks scroll this element. */}
      <div role="rowgroup" className={styles.viewport} data-testid="list-viewport">
        {orders.map((order, index) => (
          <OrderRow key={order.id} order={order} index={index} />
        ))}
      </div>
    </div>
  );
}
