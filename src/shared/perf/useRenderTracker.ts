import { useLayoutEffect } from 'react';
import { perfRegistry } from './registry';

/**
 * Counts committed renders of the component that calls it.
 *
 * It runs in a layout effect with no dependency array, so it runs once per
 * commit of this component (renders that React throws away are not counted).
 * It writes to a plain registry and never causes a render.
 */
export function useRenderTracker(name: string): void {
  useLayoutEffect(() => {
    perfRegistry.recordCommit(name);
  });
}
