import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * For tests: reads a CSS file under src/styles as a string (assumed to run from the repository root).
 * vitest returns an empty string when CSS is read with ?raw, so read it with fs.
 */
export function readCss(relativePath: string): string {
  const css = readFileSync(join(process.cwd(), 'src/styles', relativePath), 'utf8');
  if (css.length === 0) throw new Error(`CSS が空です: ${relativePath}`);
  return css;
}
