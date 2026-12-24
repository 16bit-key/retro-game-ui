import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCss } from '../test/readCss';

// The component CSS to check is determined by scanning src/styles/components/ (no hand-written list is kept; any CSS added is checked automatically).
const componentCssFiles = readdirSync(join(process.cwd(), 'src/styles/components'))
  .filter((f) => f.endsWith('.css'))
  .sort();

// Component CSS writes colors, dimensions and animation durations only as token references (hard-coded values are forbidden).
describe('部品 CSS のトークン参照', () => {
  const files = Object.fromEntries(componentCssFiles.map((f) => [f, readCss(`components/${f}`)]));

  it('部品 CSS を 1 つ以上読み取れている', () => {
    expect(componentCssFiles.length).toBeGreaterThan(0);
  });

  for (const [name, css] of Object.entries(files)) {
    const body = css.replace(/\/\*[\s\S]*?\*\//g, '');

    it(`${name} に色の直書きが無い`, () => {
      expect(body).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(body).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/);
    });

    it(`${name} に px 等の寸法の直書きが無い`, () => {
      expect(body).not.toMatch(/\b\d*\.?\d+(px|rem|em)\b/);
    });

    it(`${name} にアニメーション時間の直書きが無い`, () => {
      expect(body).not.toMatch(/\b\d*\.?\d+m?s\b/);
    });
  }
});

// Base layer (base.css): colors go through tokens, and absolute units such as px are forbidden for dimensions (0, relative units, calc and var are allowed).
describe('土台レイヤー（base.css）のトークン参照', () => {
  const body = readCss('base.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('色の直書きが無い', () => {
    expect(body).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(body).not.toMatch(/\b(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(/);
    expect(body).not.toMatch(/:\s*(white|black|red|blue|green|gray|grey)\b/);
  });

  it('px 等の絶対単位の直書きが無い', () => {
    expect(body).not.toMatch(/\b\d*\.?\d+(px|pt|pc|cm|mm|in|q)\b/i);
  });

  it('全てのセレクタが [data-rgu-theme] の配下にスコープされている', () => {
    const selectors = [...body.matchAll(/([^{}]+)\{/g)].map((m) => m[1]!.trim());
    expect(selectors.length).toBeGreaterThan(0);
    for (const group of selectors) {
      for (const selector of group.split(/,(?![^(]*\))/)) {
        expect(selector).toContain('[data-rgu-theme]');
      }
    }
  });

  it('要素単位のルールは :where() で詳細度を 0 に保つ（テーマルート・html 向けを除く）', () => {
    const selectors = [...body.matchAll(/([^{}]+)\{/g)].map((m) => m[1]!.trim());
    for (const selector of selectors) {
      if (selector === '[data-rgu-theme]' || selector.startsWith('html[data-rgu-theme]')) continue;
      expect(selector.startsWith(':where([data-rgu-theme])')).toBe(true);
    }
  });
});

// Load order: styles.css is theme → base → components; styles-core.css is the same order without base.
describe('CSS エントリの読み込み順', () => {
  const imports = (css: string) => [...css.matchAll(/@import\s+'([^']+)'/g)].map((m) => m[1]!);
  const full = imports(readCss('index.css'));
  const core = imports(readCss('core.css'));

  it('index.css は テーマ → base → 部品 の順', () => {
    const baseAt = full.indexOf('./base.css');
    expect(baseAt).toBeGreaterThan(0);
    expect(full.slice(0, baseAt).every((p) => p.startsWith('./themes/'))).toBe(true);
    expect(full.slice(baseAt + 1).every((p) => p.startsWith('./components/'))).toBe(true);
  });

  it('core.css は index.css から base を除いた並びと一致する', () => {
    expect(core).toEqual(full.filter((p) => p !== './base.css'));
  });
});

// BubbleChart tokens: defined in all themes, and font sizes have units (a font-size without a unit is invalid and falls back to inheritance).
describe('テーマのグラフ用トークン（BubbleChart）', () => {
  const themePaths = [...readCss('index.css').matchAll(/@import\s+'(\.\/themes\/[^']+)'/g)].map((m) => m[1]!.slice(2));
  const declared = (css: string, name: string) =>
    [...css.matchAll(new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'gm'))].map((m) => m[1]!.trim());

  it('テーマを 1 つ以上読み取れている', () => {
    expect(themePaths.length).toBeGreaterThan(0);
  });

  for (const path of themePaths) {
    it(`${path}: --rgu-chart-label-size は単位つきの長さで 1 回だけ定義される`, () => {
      const values = declared(readCss(path), '--rgu-chart-label-size');
      expect(values).toHaveLength(1);
      expect(values[0]).toMatch(/^\d*\.?\d+(px|rem|em)$/);
    });

    it(`${path}: BubbleChart 用のトークンが揃っている`, () => {
      const css = readCss(path);
      for (const name of ['--rgu-chart-grid-width', '--rgu-chart-bubble-opacity', '--rgu-chart-focus-dash']) {
        expect(declared(css, name), name).toHaveLength(1);
      }
      // The 4 series colors and the grid color are shared definitions (same names as AreaChart, etc.). They must not be missing.
      for (const name of ['--rgu-chart-series-1', '--rgu-chart-series-2', '--rgu-chart-series-3', '--rgu-chart-series-4', '--rgu-chart-grid']) {
        expect(declared(css, name).length, name).toBeGreaterThan(0);
      }
    });
  }
});

// SunburstChart tokens: there is exactly one each of branch colors 1-6 in every theme, and none equals the background color (to prevent branches from blending into the background and disappearing).
describe('テーマのサンバースト用トークン（SunburstChart）', () => {
  const themePaths = [...readCss('index.css').matchAll(/@import\s+'(\.\/themes\/[^']+)'/g)].map((m) => m[1]!.slice(2));
  const declared = (css: string, name: string) =>
    [...css.matchAll(new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'gm'))].map((m) => m[1]!.trim().toLowerCase());

  for (const path of themePaths) {
    it(`${path}: --rgu-sunburst-color-1〜6 が定義され、--rgu-color-bg と異なる`, () => {
      const css = readCss(path);
      const bg = declared(css, '--rgu-color-bg');
      expect(bg).toHaveLength(1);
      for (let i = 1; i <= 6; i += 1) {
        const values = declared(css, `--rgu-sunburst-color-${i}`);
        expect(values, `--rgu-sunburst-color-${i}`).toHaveLength(1);
        expect(values[0], `--rgu-sunburst-color-${i} は背景色と別の値`).not.toBe(bg[0]);
      }
    });
  }

  // mono-4 has only 4 levels, so the fills of branches 1 and 5 equal the text color. Resolve var() to verify that the selection / focus outline is not buried in those fills
  // nor in the usual border color (the background color).
  it('themes/mono-4.css: 選択線の色は、その線を当てる枝の塗りとも --rgu-color-bg とも異なる', () => {
    const css = readCss('themes/mono-4.css');
    const resolve = (name: string, depth = 0): string => {
      const raw = declared(css, name);
      expect(raw, name).toHaveLength(1);
      const ref = raw[0]!.match(/^var\((--[\w-]+)\)$/);
      if (!ref) return raw[0]!;
      expect(depth, `${name} の var() 参照が深すぎる`).toBeLessThan(5);
      return resolve(ref[1]!, depth + 1);
    };
    const bg = resolve('--rgu-color-bg');
    // The normal selection outline applies to all branches, and the alternate outline applies only to branches 1 and 5 (as specified in sunburst-chart.css).
    for (let i = 1; i <= 6; i += 1) {
      const stroke = resolve(i === 1 || i === 5 ? '--rgu-sunburst-selected-stroke-alt' : '--rgu-sunburst-selected-stroke');
      expect(stroke, `枝 ${i} の選択線は塗りと別の色`).not.toBe(resolve(`--rgu-sunburst-color-${i}`));
      expect(stroke, `枝 ${i} の選択線は背景色と別の色`).not.toBe(bg);
    }
  });
});
