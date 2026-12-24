import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  document.head.querySelectorAll('style[data-test]').forEach((el) => el.remove());
});

// jsdom 31 now actually has setPointerCapture, but the synthetic events in tests
// have no active pointer, which causes a NotFoundError. Since the goal is not to verify real browser behavior,
// disable the pointer-capture APIs in the test environment.
HTMLElement.prototype.setPointerCapture = () => undefined;
HTMLElement.prototype.releasePointerCapture = () => undefined;
HTMLElement.prototype.hasPointerCapture = () => false;
