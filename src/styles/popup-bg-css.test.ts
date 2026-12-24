import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCss } from '../test/readCss';

// Opaque token for popup surfaces (#156):
// The window-surface color --rgu-color-bg of mist-16 is translucent, so using it for floating surfaces such as suggestion lists lets the content below show through and hurts readability.
// Floating surfaces use --rgu-color-popup-bg (opaque). In other themes it has the same value as
// --rgu-color-bg so the previous look does not change; only mist-16 gets an opaque version of the translucent color.
const themeFiles = readdirSync(join(process.cwd(), 'src/styles/themes'))
  .filter((f) => f.endsWith('.css'))
  .sort();

const valueOf = (css: string, name: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .match(new RegExp(`${name}\\s*:\\s*([^;]+);`))?.[1]
    ?.trim()
    .toLowerCase();

describe('ポップアップ面の背景トークン（#156）', () => {
  for (const file of themeFiles) {
    const id = file.replace(/\.css$/, '');
    const css = readCss(`themes/${file}`);

    it(`${id} の popup-bg は不透明`, () => {
      const v = valueOf(css, '--rgu-color-popup-bg');
      expect(v, `${id} に --rgu-color-popup-bg が無い`).toBeDefined();
      expect(v).not.toMatch(/rgba\(/);
      expect(v).not.toBe('transparent');
    });

    if (id !== 'mist-16') {
      it(`${id} の popup-bg は bg と同値（見た目を変えない）`, () => {
        expect(valueOf(css, '--rgu-color-popup-bg')).toBe(valueOf(css, '--rgu-color-bg'));
      });
    }
  }

  it('mist-16 の popup-bg は窓面色の不透明版 #0e1626', () => {
    const css = readCss('themes/mist-16.css');
    expect(valueOf(css, '--rgu-color-popup-bg')).toBe('#0e1626');
  });

  // The targets are the selectors listed in Issue #156 (line numbers are as of when it was filed).
  // To pin down the intent of "use it only on the target surfaces", check per selector rather than by number of occurrences.
  const spots: Record<string, string[]> = {
    'select.css': ['.rgu-select__field'],
    'combo-core.css': ['.rgu-combo__field', '.rgu-combo__list'],
    'picker-core.css': ['.rgu-picker__trigger', '.rgu-picker__panel'],
    'color-picker.css': ['.rgu-colorpicker__thumb', '.rgu-colorpicker__input'],
    'time-picker.css': ['.rgu-timepicker__column'],
    // #183: floating surfaces not listed in #156 (surfaces overlaid on the screen) get the same treatment.
    // Surfaces within the normal flow, such as bars and input fields, are out of scope (the menubar itself, the spotlight input field,
    // and things like Notification that have no placement of their own and depend on where the consumer puts them).
    'popover.css': ['.rgu-popover__panel'],
    'popup-menu.css': ['.rgu-popup-menu__list'],
    'menubar.css': ['.rgu-menubar__popup'],
    'spotlight.css': ['.rgu-spotlight__panel'],
    'confirm-edit.css': ['.rgu-confirm-edit__pop'],
    'popconfirm.css': ['.rgu-popconfirm__pop'],
    'tooltip.css': ['.rgu-tooltip'],
    'tour.css': ['.rgu-tour__bubble'],
    'drawer.css': ['.rgu-drawer'],
    'snackbar.css': ['.rgu-snackbar'],
    'lightbox.css': ['.rgu-lightbox__figure'],
    'overlay.css': ['.rgu-overlay__panel'],
    'speed-dial.css': ['.rgu-speeddial__action'],
  };
  // A rule for the same selector may be split across multiple blocks, so check all blocks.
  const blocksOf = (css: string, selector: string) => {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const blocks: string[] = [];
    let at = clean.indexOf(selector);
    while (at >= 0) {
      const open = clean.indexOf('{', at);
      const close = clean.indexOf('}', open);
      if (open < 0 || close < 0) break;
      blocks.push(clean.slice(open, close));
      at = clean.indexOf(selector, close);
    }
    return blocks;
  };
  // The 5 files from #156 are entirely target surfaces, so any remaining --rgu-color-bg is forbidden.
  // The files from #183 also contain in-flow surfaces (bars, input fields, buttons), so those are not targeted.
  const fullySwitched = new Set([
    'select.css',
    'combo-core.css',
    'picker-core.css',
    'color-picker.css',
    'time-picker.css',
  ]);
  for (const [file, selectors] of Object.entries(spots)) {
    for (const selector of selectors) {
      it(`${file} の ${selector} は popup-bg を使う`, () => {
        const css = readCss(`components/${file}`);
        const blocks = blocksOf(css, selector);
        expect(blocks.length, `${file} に ${selector} が無い`).toBeGreaterThan(0);
        expect(blocks.join('\n')).toContain('background: var(--rgu-color-popup-bg);');
      });
    }
    if (fullySwitched.has(file)) {
      it(`${file} に --rgu-color-bg の面は残っていない`, () => {
        const css = readCss(`components/${file}`);
        expect(css).not.toContain('background: var(--rgu-color-bg);');
      });
    }
  }
});
