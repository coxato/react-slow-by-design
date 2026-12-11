import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import type { Order } from '@shared/data';
import { COLUMNS, ROW_HEIGHT } from './columns';
import { OrderRow } from './OrderRow';
import type { SortKey, SortState } from './sort';
import styles from './OrdersPage.module.css';

interface OrdersTableProps {
  orders: Order[];
  sort: SortState;
  onSort: (key: SortKey) => void;
}

export function OrdersTable({ orders, sort, onSort }: OrdersTableProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  // Only the rows in (or near) the visible window are rendered.
  const virtualizer = useVirtualizer({
    count: orders.length,
    getScrollElement: () => viewportRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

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
      <div role="rowgroup" ref={viewportRef} className={styles.viewport} data-testid="list-viewport">
        {/* A spacer as tall as all rows, so the scrollbar looks and works as before. */}
        <div className={styles.spacer} style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((item) => (
            <OrderRow
              key={orders[item.index].id}
              order={orders[item.index]}
              index={item.index}
              style={{ transform: `translateY(${item.start}px)` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
