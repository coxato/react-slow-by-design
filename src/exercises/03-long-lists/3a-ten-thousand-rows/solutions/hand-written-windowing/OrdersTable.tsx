import { useRef } from 'react';
import type { Order } from '@shared/data';
import { COLUMNS, ROW_HEIGHT } from './columns';
import { OrderRow } from './OrderRow';
import type { SortKey, SortState } from './sort';
import { useWindowedRange } from './useWindowedRange';
import styles from './OrdersPage.module.css';

const VIEWPORT_HEIGHT = 600; // matches .viewport in the CSS

interface OrdersTableProps {
  orders: Order[];
  sort: SortState;
  onSort: (key: SortKey) => void;
}

export function OrdersTable({ orders, sort, onSort }: OrdersTableProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const { start, end, totalHeight, onScroll } = useWindowedRange(viewportRef, {
    count: orders.length,
    rowHeight: ROW_HEIGHT,
    initialViewportHeight: VIEWPORT_HEIGHT,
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
      <div role="rowgroup" ref={viewportRef} className={styles.viewport} data-testid="list-viewport" onScroll={onScroll}>
        <div className={styles.spacer} style={{ height: totalHeight }}>
          {orders.slice(start, end).map((order, offset) => {
            const index = start + offset;
            return <OrderRow key={order.id} order={order} index={index} style={{ transform: `translateY(${index * ROW_HEIGHT}px)` }} />;
          })}
        </div>
      </div>
    </div>
  );
}
