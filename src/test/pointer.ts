import { fireEvent } from '@testing-library/react';

/**
 * For tests: jsdom has no PointerEvent and drops clientX / clientY, so
 * it sends an event of the same name as a MouseEvent to convey the coordinates.
 */
export function firePointer(
  target: Element,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  init: { clientX?: number; clientY?: number; button?: number } = {},
): void {
  fireEvent(target, new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init }));
}
