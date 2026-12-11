import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { trackWork } from '@shared/perf';
import { Spinner } from '@shared/ui';
import { fetchOrders, ordersQueryKey } from './api';
import { OrdersTable } from './OrdersTable';
import { DEFAULT_SORT, nextSort, sortOrders, type SortKey } from './sort';
import styles from './OrdersPage.module.css';

export function OrdersPage() {
  const ordersQuery = useQuery({ queryKey: ordersQueryKey, queryFn: fetchOrders });
  const [sort, setSort] = useState(DEFAULT_SORT);

  if (ordersQuery.isPending) {
    return (
      <div className={styles.loading}>
        <Spinner size="large" label="Loading orders" />
      </div>
    );
  }
  if (ordersQuery.isError) return <p role="alert">Could not load orders.</p>;

  // Keep: the HUD counts each sort under "Tracked calls".
  const orders = trackWork('sortOrders', () => sortOrders(ordersQuery.data.items, sort));

  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Orders</h2>
        <p className={styles.subtitle}>{orders.length.toLocaleString('en-US')} orders in the last 12 months · click a column header to sort</p>
      </header>
      <OrdersTable orders={orders} sort={sort} onSort={(key: SortKey) => setSort(nextSort(sort, key))} />
    </div>
  );
}
