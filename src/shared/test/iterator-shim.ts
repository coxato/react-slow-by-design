/**
 * A global `Iterator` with the helper methods jsdom uses, for runtimes that lack them.
 *
 * jsdom 30.1+ writes `class ChildrenIterator extends Iterator` and calls `.find()` on it. Node 22+ has
 * both, but StackBlitz runs Node in the browser (WebContainers) and, at least in some browsers, has
 * neither: every test worker then failed to start with "Iterator is not defined". Where `Iterator`
 * exists, this file changes nothing.
 */
type AnyIterator = Iterator<unknown> & Record<string, unknown>;
type Callback = (value: unknown, index: number) => unknown;

const iteratorPrototype = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]())) as Record<string, unknown>;

function* entries(iterator: AnyIterator): Generator<[unknown, number]> {
  let index = 0;
  for (let step = iterator.next(); !step.done; step = iterator.next()) yield [step.value, index++];
}

const helpers: Record<string, (this: AnyIterator, ...args: never[]) => unknown> = {
  find(this: AnyIterator, callback: Callback) {
    for (const [value, index] of entries(this)) if (callback(value, index)) return value;
    return undefined;
  },
  some(this: AnyIterator, callback: Callback) {
    for (const [value, index] of entries(this)) if (callback(value, index)) return true;
    return false;
  },
  every(this: AnyIterator, callback: Callback) {
    for (const [value, index] of entries(this)) if (!callback(value, index)) return false;
    return true;
  },
  forEach(this: AnyIterator, callback: Callback) {
    for (const [value, index] of entries(this)) callback(value, index);
  },
  toArray(this: AnyIterator) {
    return Array.from(entries(this), ([value]) => value);
  },
  *map(this: AnyIterator, callback: Callback) {
    for (const [value, index] of entries(this)) yield callback(value, index);
  },
  *filter(this: AnyIterator, callback: Callback) {
    for (const [value, index] of entries(this)) if (callback(value, index)) yield value;
  },
};

for (const [name, helper] of Object.entries(helpers)) {
  if (typeof iteratorPrototype[name] !== 'function') {
    Object.defineProperty(iteratorPrototype, name, { value: helper, writable: true, configurable: true });
  }
}

const scope = globalThis as unknown as Record<string, unknown>;
if (typeof scope.Iterator !== 'function') {
  // A plain function works as a base class: `super()` calls it and the instance keeps the subclass's prototype.
  function Iterator() {}
  Iterator.prototype = iteratorPrototype;
  Object.defineProperty(scope, 'Iterator', { value: Iterator, writable: true, configurable: true });
}
