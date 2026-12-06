/**
 * Tracks the largest number of elements matching `selector` that were in the
 * DOM at any moment, from now until `stop()`.
 *
 * @example
 * const rows = observeMax('[data-testid="order-row"]');
 * // …interact…
 * expectGoal('Most order rows in the DOM', rows.max).toBeAtMost(100);
 */
export function observeMax(selector: string, root: ParentNode & Node = document.body) {
  let max = 0;
  const measure = () => {
    max = Math.max(max, root.querySelectorAll(selector).length);
  };
  measure();
  const observer = new MutationObserver(measure);
  observer.observe(root, { childList: true, subtree: true });
  return {
    get max() {
      measure();
      return max;
    },
    get current() {
      return root.querySelectorAll(selector).length;
    },
    stop() {
      observer.disconnect();
    },
  };
}
