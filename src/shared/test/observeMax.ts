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

/**
 * Watches how many elements match `selector` over time. Besides the maximum,
 * it tells whether the count ever dropped back to 0 after being above 0
 * (e.g. results that flash empty between two searches).
 */
export function observeCount(selector: string, root: ParentNode & Node = document.body) {
  let max = 0;
  let appeared = false;
  let emptiedAfterAppearing = 0;
  let previous = 0;
  const measure = () => {
    const count = root.querySelectorAll(selector).length;
    max = Math.max(max, count);
    if (count > 0) appeared = true;
    if (appeared && previous > 0 && count === 0) emptiedAfterAppearing += 1;
    previous = count;
  };
  measure();
  const observer = new MutationObserver(measure);
  observer.observe(root, { childList: true, subtree: true });
  return {
    get max() {
      measure();
      return max;
    },
    /** How many times the count went from >0 back to 0. */
    get timesEmptied() {
      measure();
      return emptiedAfterAppearing;
    },
    get current() {
      return root.querySelectorAll(selector).length;
    },
    stop() {
      observer.disconnect();
    },
  };
}
