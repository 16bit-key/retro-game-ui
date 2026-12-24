/** Glyph name → SVG path data (assumes viewBox 0 0 24 24). Built only from simple geometric shapes. */
const glyphs = new Map<string, string>(
  Object.entries({
    close: 'M5 7l2-2 5 5 5-5 2 2-5 5 5 5-2 2-5-5-5 5-2-2 5-5z',
    up: 'M12 4l8 9h-5v7H9v-7H4z',
    down: 'M12 20l8-9h-5V4H9v7H4z',
    left: 'M4 12l9-8v5h7v6h-7v5z',
    right: 'M20 12l-9-8v5H4v6h7v5z',
    check: 'M3 12l3-3 4 4 8-8 3 3-11 11z',
    plus: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
    minus: 'M4 10h16v4H4z',
    search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM15 16l2-2 5 5-2 2z',
    menu: 'M4 5h16v3H4zM4 10.5h16v3H4zM4 16h16v3H4z',
    play: 'M7 4l13 8-13 8z',
    stop: 'M6 6h12v12H6z',
    pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  }),
);

/** List of standard glyph names (excludes ones added by registration). */
export const standardIconNames: readonly string[] = [...glyphs.keys()];

/** Registers a single glyph. A glyph with the same name is overwritten. Write the path in viewBox 0 0 24 24 coordinates. */
export function registerIcon(name: string, path: string): void {
  glyphs.set(name, path);
}

/** Registers multiple glyphs at once. */
export function registerIcons(entries: Record<string, string>): void {
  for (const [name, path] of Object.entries(entries)) registerIcon(name, path);
}

/**
 * Returns the registered path data, or undefined if not registered.
 * @internal
 */
export function getIconPath(name: string): string | undefined {
  return glyphs.get(name);
}
