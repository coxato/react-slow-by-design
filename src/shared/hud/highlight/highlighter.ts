import { collectRenderedComponents, type FiberRoot } from './fiber';

/**
 * "Highlight renders": outlines every component that renders, like React
 * DevTools' "Highlight updates", but always one click away in the HUD.
 *
 * It listens to React through the same global hook React DevTools uses.
 * The hook must exist before react-dom loads, so `install.ts` is the first
 * import of `main.tsx`. When the switch is off, the listener returns at once.
 *
 * Outlines are drawn on a canvas outside every React root, so they add no
 * renders and only one DOM node. The HUD's own root is ignored.
 */

const FADE_MS = 900;
const MAX_LABELS = 80;
const HUD_CONTAINER_ID = 'perf-hud-root';

interface DevToolsHook {
  renderers?: Map<number, unknown>;
  supportsFiber?: boolean;
  isDisabled?: boolean;
  inject?: (internals: unknown) => number;
  onCommitFiberRoot?: (rendererId: number, root: FiberRoot, ...rest: unknown[]) => void;
  onCommitFiberUnmount?: (...args: unknown[]) => void;
  [key: string]: unknown;
}

type HookWindow = Window & { __REACT_DEVTOOLS_GLOBAL_HOOK__?: DevToolsHook };

interface Outline {
  name: string;
  /** Renders of this element since its outline appeared (the count restarts once it fades). */
  count: number;
  lastAt: number;
}

let enabled = false;
const listeners = new Set<() => void>();
const outlines = new Map<Element, Outline>();
let canvas: HTMLCanvasElement | null = null;
let frame: number | null = null;
let installed = false;

function isHudRoot(root: FiberRoot): boolean {
  const container = root.containerInfo;
  return container instanceof Element && container.id === HUD_CONTAINER_ID;
}

/** Called by React after every commit (through the hook). Exported for tests. */
export function handleCommit(root: FiberRoot): void {
  if (!enabled || isHudRoot(root)) return;
  const now = performance.now();
  for (const component of collectRenderedComponents(root)) {
    for (const element of component.elements) {
      const outline = outlines.get(element);
      if (outline && now - outline.lastAt < FADE_MS) {
        outline.count += 1;
        outline.lastAt = now;
      } else {
        outlines.set(element, { name: component.name, count: 1, lastAt: now });
      }
    }
  }
  scheduleDraw();
}

/**
 * Creates the DevTools hook if there is none, or wraps the existing one
 * (React DevTools extension, React Refresh). Safe to call more than once.
 */
export function installRenderHighlighter(target: Window = window): void {
  const win = target as HookWindow;
  if (installed) return;
  installed = true;

  if (!win.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    let nextId = 0;
    const renderers = new Map<number, unknown>();
    win.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      renderers,
      supportsFiber: true,
      inject: (internals) => {
        const id = ++nextId;
        renderers.set(id, internals);
        return id;
      },
      onCommitFiberRoot: () => {},
      onCommitFiberUnmount: () => {},
    };
  }

  const hook = win.__REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (hook.isDisabled) return;
  const previous = hook.onCommitFiberRoot;
  try {
    hook.onCommitFiberRoot = function (rendererId, root, ...rest) {
      try {
        handleCommit(root);
      } catch {
        // Never let the overlay break the app.
      }
      return previous?.call(this, rendererId, root, ...rest);
    };
  } catch {
    // A read-only hook: highlighting is simply unavailable.
  }
}

// ---------------------------------------------------------------- drawing

function ensureCanvas(): HTMLCanvasElement {
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.renderHighlights = '';
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    // Just below the HUD.
    zIndex: '2147482999',
  });
  document.body.appendChild(canvas);
  return canvas;
}

function removeCanvas(): void {
  canvas?.remove();
  canvas = null;
}

function scheduleDraw(): void {
  if (frame === null) frame = requestAnimationFrame(draw);
}

/** Purple for one render, orange for a few, red for many. */
function colorFor(count: number): [number, number, number] {
  if (count >= 5) return [220, 38, 38];
  if (count >= 2) return [234, 138, 12];
  return [124, 58, 237];
}

function draw(): void {
  frame = null;
  if (!enabled) return;
  const target = ensureCanvas();
  const context = target.getContext('2d');
  if (!context) return;

  const ratio = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (target.width !== Math.round(width * ratio) || target.height !== Math.round(height * ratio)) {
    target.width = Math.round(width * ratio);
    target.height = Math.round(height * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  context.textBaseline = 'top';

  const now = performance.now();
  let labels = 0;
  for (const [element, outline] of outlines) {
    const age = now - outline.lastAt;
    if (age >= FADE_MS || !element.isConnected) {
      outlines.delete(element);
      continue;
    }
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    if (rect.bottom < 0 || rect.right < 0 || rect.top > height || rect.left > width) continue;

    const alpha = 1 - age / FADE_MS;
    const [r, g, b] = colorFor(outline.count);
    context.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.08 * alpha})`;
    context.fillRect(rect.left, rect.top, rect.width, rect.height);
    context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    context.lineWidth = 1.5;
    context.strokeRect(rect.left + 0.75, rect.top + 0.75, rect.width - 1.5, rect.height - 1.5);

    // Production builds shorten component names, so labels are for development.
    if (import.meta.env.DEV && labels < MAX_LABELS && rect.width >= 60 && rect.height >= 14) {
      labels += 1;
      const text = outline.count > 1 ? `${outline.name} ×${outline.count}` : outline.name;
      const textWidth = context.measureText(text).width + 8;
      const labelTop = rect.top >= 14 ? rect.top - 14 : rect.top;
      context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      context.fillRect(rect.left, labelTop, textWidth, 14);
      context.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      context.fillText(text, rect.left + 4, labelTop + 2);
    }
  }

  if (outlines.size > 0) scheduleDraw();
  else context.clearRect(0, 0, width, height);
}

// ---------------------------------------------------------------- public API

export const renderHighlighter = {
  isEnabled: (): boolean => enabled,
  setEnabled(next: boolean): void {
    if (next === enabled) return;
    enabled = next;
    if (!next) {
      outlines.clear();
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      removeCanvas();
    }
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** For tests: the elements outlined right now and their render counts. */
  outlined(): { element: Element; name: string; count: number }[] {
    return [...outlines].map(([element, outline]) => ({ element, name: outline.name, count: outline.count }));
  },
};
