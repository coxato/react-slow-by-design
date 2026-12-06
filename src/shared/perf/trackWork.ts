import { perfRegistry } from './registry';

/**
 * Runs `fn` and counts the call under `name`.
 *
 * @example
 * const sorted = trackWork('sortOrders', () => sortOrders(orders, sort));
 */
export function trackWork<T>(name: string, fn: () => T): T {
  perfRegistry.recordCall(name);
  return fn();
}
