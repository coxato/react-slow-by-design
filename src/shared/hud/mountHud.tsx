import { createRoot } from 'react-dom/client';
import { Hud } from './Hud';

/**
 * Mounts the HUD in its own React root, outside the app's tree, so its own
 * renders never show up in (or affect) the exercise's measurements.
 */
export function mountHud(): void {
  const container = document.createElement('div');
  container.id = 'perf-hud-root';
  document.body.appendChild(container);
  createRoot(container).render(<Hud />);
}
