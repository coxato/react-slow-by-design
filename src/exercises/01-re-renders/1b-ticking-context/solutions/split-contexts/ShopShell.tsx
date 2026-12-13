import { useTheme } from './AppContext';
import { Footer } from './Footer';
import { Header } from './Header';
import { ProductGrid } from './ProductGrid';
import { Sidebar } from './Sidebar';
import styles from './Shop.module.css';

export function ShopShell() {
  const { theme } = useTheme();
  return (
    <div className={styles.shell} data-theme={theme}>
      <Header />
      <div className={styles.body}>
        <Sidebar />
        <ProductGrid />
      </div>
      <Footer />
    </div>
  );
}
