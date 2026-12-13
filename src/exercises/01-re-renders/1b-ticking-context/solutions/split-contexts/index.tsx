import { AppProvider } from './AppContext';
import { ShopShell } from './ShopShell';

// Keep: the app and the checks load the exercise from this default export.
export default function Shop() {
  return (
    <AppProvider>
      <ShopShell />
    </AppProvider>
  );
}
