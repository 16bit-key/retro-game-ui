import { readCss } from '../test/readCss';

// Test that pins the color adjustments from #157.
// - In phosphor-16, chart-1 and chart-2 had hues that were too close, so chart-2 was moved toward blue.
// - The cream-16 Heatmap puts white text (--rgu-heatmap-text-strong) on level-2 and above, so
//   the backgrounds of level-2 to 4 keep a contrast of at least 4.5:1 against white.
const valueOf = (css: string, name: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .match(new RegExp(`${name}\\s*:\\s*([^;]+);`))?.[1]
    ?.trim()
    .toLowerCase();

const luminance = (hex: string) => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c > 0.03928 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92);
  return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const hue = (hex: string) => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r!, g!, b!);
  const min = Math.min(r!, g!, b!);
  const d = max - min;
  if (d === 0) return 0;
  let deg: number;
  if (max === r) deg = 60 * (((g! - b!) / d) % 6);
  else if (max === g) deg = 60 * ((b! - r!) / d + 2);
  else deg = 60 * ((r! - g!) / d + 4);
  return (deg + 360) % 360;
};

describe('テーマ色の調整（#157）', () => {
  it('phosphor-16 の系列 1 色目と 2 色目は色相が 25 度以上離れている', () => {
    const css = readCss('themes/phosphor-16.css');
    // phosphor-16 repeats the same color sequence in three groups (chart / donut / sunburst), so check all of them
    for (const group of ['--rgu-chart', '--rgu-donut-segment', '--rgu-sunburst-color']) {
      const c1 = valueOf(css, `${group}-1`)!;
      const c2 = valueOf(css, `${group}-2`)!;
      const diff = Math.abs(hue(c1) - hue(c2));
      expect(Math.min(diff, 360 - diff), group).toBeGreaterThanOrEqual(25);
    }
  });

  it('cream-16 の Heatmap level-2〜4 は白文字と 4.5:1 以上ある', () => {
    const css = readCss('themes/cream-16.css');
    const strong = valueOf(css, '--rgu-heatmap-text-strong')!;
    for (const level of [2, 3, 4]) {
      const bg = valueOf(css, `--rgu-heatmap-level-${level}`)!;
      expect(contrast(bg, strong), `level-${level} ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('cream-16 の Heatmap の段は単調に暗くなる', () => {
    const css = readCss('themes/cream-16.css');
    const ls = [0, 1, 2, 3, 4].map((n) => luminance(valueOf(css, `--rgu-heatmap-level-${n}`)!));
    for (let i = 1; i < ls.length; i++) expect(ls[i]!).toBeLessThan(ls[i - 1]!);
  });
});
