import { useEffect, useState, type RefObject, type UIEvent } from 'react';

interface WindowedRangeOptions {
  count: number;
  rowHeight: number;
  /** Used until the real height is measured (and in environments without ResizeObserver). */
  initialViewportHeight: number;
  /** Extra rows above and below the visible window, so fast scrolling shows no gaps. */
  overscan: number;
}

/**
 * Which rows are visible, for a list where every row has the same height.
 * With a fixed height, the maths is simple: the first visible row is
 * scrollTop / rowHeight.
 */
export function useWindowedRange(
  viewportRef: RefObject<HTMLElement | null>,
  { count, rowHeight, initialViewportHeight, overscan }: WindowedRangeOptions,
) {
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(initialViewportHeight);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setViewportHeight(entry.contentRect.height));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewportRef]);

  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(count, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan);

  return {
    start,
    end,
    totalHeight: count * rowHeight,
    onScroll: (event: UIEvent<HTMLElement>) => setScrollTop(event.currentTarget.scrollTop),
  };
}
