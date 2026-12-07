/**
 * Reads React's fiber tree after a commit to find the components that
 * actually rendered. Uses only what React itself exposes to DevTools.
 *
 * - A fiber whose component function ran in this render has the
 *   `PerformedWork` flag. A new fiber (no `alternate`) was just mounted.
 * - When React skips a whole subtree, the fiber keeps its old children:
 *   `fiber.child === fiber.alternate.child`. We don't walk into those.
 */

export interface Fiber {
  tag: number;
  type: unknown;
  flags: number;
  child: Fiber | null;
  sibling: Fiber | null;
  alternate: Fiber | null;
  stateNode: unknown;
}

export interface FiberRoot {
  current: Fiber;
  containerInfo: unknown;
}

export interface RenderedComponent {
  name: string;
  /** The component's outermost DOM elements (what we outline). */
  elements: Element[];
}

// React work tags (stable since React 16).
const FUNCTION_COMPONENT = 0;
const CLASS_COMPONENT = 1;
const HOST_PORTAL = 4;
const HOST_COMPONENT = 5;
const FORWARD_REF = 11;
const SIMPLE_MEMO_COMPONENT = 15;
const HOST_HOISTABLE = 26;
const HOST_SINGLETON = 27;

const PERFORMED_WORK = 1;

const COMPONENT_TAGS = new Set([FUNCTION_COMPONENT, CLASS_COMPONENT, FORWARD_REF, SIMPLE_MEMO_COMPONENT]);
const HOST_TAGS = new Set([HOST_COMPONENT, HOST_HOISTABLE, HOST_SINGLETON]);

function didRender(fiber: Fiber): boolean {
  return fiber.alternate === null || (fiber.flags & PERFORMED_WORK) !== 0;
}

/** False when React reused the old children as they were (nothing below rendered). */
function childrenWereReached(fiber: Fiber): boolean {
  return fiber.child !== null && (fiber.alternate === null || fiber.child !== fiber.alternate.child);
}

export function componentName(fiber: Fiber): string {
  const type = fiber.type as { displayName?: string; name?: string; render?: { displayName?: string; name?: string } } | null;
  if (!type) return 'Anonymous';
  if (typeof type === 'function' || typeof type === 'object') {
    return type.displayName || type.name || type.render?.displayName || type.render?.name || 'Anonymous';
  }
  return 'Anonymous';
}

/** The first DOM elements under a component (not inside portals). */
export function outermostElements(fiber: Fiber): Element[] {
  const elements: Element[] = [];
  const stack: Fiber[] = fiber.child ? [fiber.child] : [];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node.sibling) stack.push(node.sibling);
    if (HOST_TAGS.has(node.tag)) {
      if (node.stateNode instanceof Element) elements.push(node.stateNode);
    } else if (node.tag !== HOST_PORTAL && node.child) {
      stack.push(node.child);
    }
  }
  return elements;
}

/** Every component that rendered (or mounted) in the commit that produced `root.current`. */
export function collectRenderedComponents(root: FiberRoot): RenderedComponent[] {
  const rendered: RenderedComponent[] = [];
  const top = root.current;
  if (!childrenWereReached(top)) return rendered;

  const stack: Fiber[] = [top.child!];
  while (stack.length > 0) {
    const fiber = stack.pop()!;
    // Siblings of a reached fiber were reached too (React clones the whole child list).
    if (fiber.sibling) stack.push(fiber.sibling);
    if (COMPONENT_TAGS.has(fiber.tag) && didRender(fiber)) {
      const elements = outermostElements(fiber);
      if (elements.length > 0) rendered.push({ name: componentName(fiber), elements });
    }
    if (childrenWereReached(fiber)) stack.push(fiber.child!);
  }
  return rendered;
}
