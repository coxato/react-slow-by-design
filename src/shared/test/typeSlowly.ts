import type { UserEvent } from '@testing-library/user-event';
import { advanceTime } from './scroll';

/**
 * Types `text` one key at a time, letting `delayMs` pass between keys (fake or
 * real timers). Unlike user-event's `delay` option, time passes asynchronously,
 * so network answers and effects can land *between* keystrokes, like in a
 * browser.
 */
export async function typeSlowly(user: UserEvent, element: Element, text: string, { delayMs = 40 } = {}): Promise<void> {
  for (let index = 0; index < text.length; index++) {
    await user.type(element, text[index], { skipClick: index > 0 });
    await advanceTime(delayMs);
  }
}
