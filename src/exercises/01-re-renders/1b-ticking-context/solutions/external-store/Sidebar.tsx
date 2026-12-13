import { getProducts } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { useApp } from './AppContext';
import styles from './Shop.module.css';

const categories = [...new Set(getProducts().map((product) => product.category))].sort();

export function Sidebar() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('Sidebar');
  const { user } = useApp();
  return (
    <aside className={styles.sidebar}>
      <p className={styles.greeting}>Hi, {user.name.split(' ')[0]}</p>
      <h3 className={styles.sidebarTitle}>Departments</h3>
      <ul className={styles.categories}>
        {categories.map((category) => (
          <li key={category}>{category}</li>
        ))}
      </ul>
    </aside>
  );
}
