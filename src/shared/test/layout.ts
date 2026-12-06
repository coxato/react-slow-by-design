/**
 * jsdom does no layout: every size is 0 and nothing scrolls. `mockLayout`
 * gives chosen elements fake sizes so list virtualizers (TanStack Virtual,
 * hand-written windowing, …) can work in tests, and adds `scrollTo` /
 * `scrollBy` / `scrollIntoView`, which jsdom lacks on elements.
 *
 * Mocks are removed automatically after each test.
 */

export interface MockLayoutOptions {
  /** The scroll container. Default selector: `[data-testid="list-viewport"]`. */
  viewport: { width: number; height: number; selector?: string };
  /** List items. Default selector: `[data-index]`. */
  itemSize?: { height: number; width?: number; selector?: string };
}

type Restore = () => void;
const restorers: Restore[] = [];

function patch<T extends object>(target: T, key: PropertyKey, descriptor: PropertyDescriptor) {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, ...descriptor });
  restorers.push(() => {
    if (original) Object.defineProperty(target, key, original);
    else delete (target as Record<PropertyKey, unknown>)[key];
  });
}

function scrollElementTo(element: Element, top: number | undefined, left: number | undefined) {
  if (top !== undefined) element.scrollTop = Math.max(0, top);
  if (left !== undefined) element.scrollLeft = Math.max(0, left);
  element.dispatchEvent(new Event('scroll'));
}

export function mockLayout({ viewport, itemSize }: MockLayoutOptions): Restore {
  const viewportSelector = viewport.selector ?? '[data-testid="list-viewport"]';
  const itemSelector = itemSize?.selector ?? '[data-index]';
  const proto = HTMLElement.prototype;

  const size = (element: Element, axis: 'width' | 'height'): number | undefined => {
    if (element.matches(viewportSelector)) return viewport[axis];
    if (itemSize && element.matches(itemSelector)) return axis === 'height' ? itemSize.height : (itemSize.width ?? viewport.width);
    return undefined;
  };

  const sizeGetter = (axis: 'width' | 'height', key: 'clientWidth' | 'clientHeight' | 'offsetWidth' | 'offsetHeight') => {
    const original = Object.getOwnPropertyDescriptor(proto, key) ?? Object.getOwnPropertyDescriptor(Element.prototype, key);
    return {
      get(this: HTMLElement) {
        return size(this, axis) ?? (original?.get?.call(this) as number | undefined) ?? 0;
      },
    };
  };

  patch(proto, 'clientWidth', sizeGetter('width', 'clientWidth'));
  patch(proto, 'clientHeight', sizeGetter('height', 'clientHeight'));
  patch(proto, 'offsetWidth', sizeGetter('width', 'offsetWidth'));
  patch(proto, 'offsetHeight', sizeGetter('height', 'offsetHeight'));

  const originalRect = Element.prototype.getBoundingClientRect;
  patch(Element.prototype, 'getBoundingClientRect', {
    value(this: Element) {
      const width = size(this, 'width');
      const height = size(this, 'height');
      if (width === undefined || height === undefined) return originalRect.call(this);
      return { x: 0, y: 0, top: 0, left: 0, width, height, right: width, bottom: height, toJSON: () => ({}) } as DOMRect;
    },
  });

  patch(Element.prototype, 'scrollTo', {
    value(this: Element, xOrOptions?: number | ScrollToOptions, y?: number) {
      if (typeof xOrOptions === 'object') scrollElementTo(this, xOrOptions.top, xOrOptions.left);
      else scrollElementTo(this, y, xOrOptions);
    },
  });
  patch(Element.prototype, 'scrollBy', {
    value(this: Element, xOrOptions?: number | ScrollToOptions, y?: number) {
      if (typeof xOrOptions === 'object') {
        scrollElementTo(this, this.scrollTop + (xOrOptions.top ?? 0), this.scrollLeft + (xOrOptions.left ?? 0));
      } else {
        scrollElementTo(this, this.scrollTop + (y ?? 0), this.scrollLeft + (xOrOptions ?? 0));
      }
    },
  });
  if (!('scrollIntoView' in Element.prototype)) {
    patch(Element.prototype, 'scrollIntoView', { value() {} });
  }

  return restoreLayoutMocks;
}

/** Removes every layout mock. Runs after each test (see setup.ts). */
export function restoreLayoutMocks(): void {
  while (restorers.length > 0) restorers.pop()?.();
}
