import { readCss } from '../test/readCss';

// Test that pins the color adjustments from #178.
// The insufficient Heatmap contrast that #157 fixed only for cream-16 remained in the other four themes too.
// Level-2 and above carry --rgu-heatmap-text-strong text, so
// the backgrounds of level-2 to 4 keep a contrast of at least 4.5:1 against text-strong, and the levels get monotonically darker.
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

// To keep its 4 levels, mono-4 builds the Heatmap levels from a translucent (rgba) darkest color.
// What is actually seen is that color overlaid on the window-surface color (--rgu-color-bg), so measure it after compositing too.
const effective = (value: string, backdropHex: string) => {
  const m = value.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)/);
  if (!m) return value;
  const h = backdropHex.replace('#', '');
  const bg = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = Number(m[4]);
  const rgb = [1, 2, 3].map((i) => Math.round(Number(m[i]) * a + bg[i - 1]! * (1 - a)));
  return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

const themes = ['pastel-16', 'vivid-16', 'mono-4', 'classic-16'];

describe('テーマ色の調整（#178）', () => {
  for (const theme of themes) {
    it(`${theme} の Heatmap level-2〜4 は text-strong と 4.5:1 以上ある`, () => {
      const css = readCss(`themes/${theme}.css`);
      const strong = valueOf(css, '--rgu-heatmap-text-strong')!;
      const backdrop = valueOf(css, '--rgu-color-bg')!;
      for (const level of [2, 3, 4]) {
        const bg = effective(valueOf(css, `--rgu-heatmap-level-${level}`)!, backdrop);
        expect(contrast(bg, strong), `${theme} level-${level} ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${theme} の Heatmap の段は単調に暗くなる`, () => {
      const css = readCss(`themes/${theme}.css`);
      // level-0 is the background color and its character differs per theme (vivid-16 is gray and close in luminance to level-1), so
      // pin monotonicity of the levels from level-1 onward, where color is applied.
      const backdrop = valueOf(css, '--rgu-color-bg')!;
      const ls = [1, 2, 3, 4].map((n) =>
        luminance(effective(valueOf(css, `--rgu-heatmap-level-${n}`)!, backdrop)),
      );
      for (let i = 1; i < ls.length; i++) expect(ls[i]!).toBeLessThan(ls[i - 1]!);
    });
  }

  // classic-16 was rebuilt so levels 0 and 1 also became a dark background + milky-white text,
  // so pin the same 4.5:1 as levels 2 and above for --rgu-heatmap-text too (review comment on PR #223).
  it('classic-16 の Heatmap level-0・1 は heatmap-text と 4.5:1 以上ある', () => {
    const css = readCss('themes/classic-16.css');
    const text = valueOf(css, '--rgu-heatmap-text')!;
    const backdrop = valueOf(css, '--rgu-color-bg')!;
    for (const level of [0, 1]) {
      const bg = effective(valueOf(css, `--rgu-heatmap-level-${level}`)!, backdrop);
      expect(contrast(bg, text), `classic-16 level-${level} ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  // classic-16's danger is used both for text color (error messages) and for the badge background carrying navy text, so
  // pin the contrast against the window surface and against the badge text (accent-text) (re-review comment on PR #223).
  it('classic-16 の color-danger は color-bg と 4.5:1 以上ある', () => {
    const css = readCss('themes/classic-16.css');
    const danger = valueOf(css, '--rgu-color-danger')!;
    const bg = valueOf(css, '--rgu-color-bg')!;
    expect(contrast(danger, bg), `danger ${danger} on bg ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('classic-16 の accent-text は success／warning／danger と 4.5:1 以上ある', () => {
    const css = readCss('themes/classic-16.css');
    const onAccent = valueOf(css, '--rgu-color-accent-text')!;
    for (const name of ['--rgu-color-success', '--rgu-color-warning', '--rgu-color-danger']) {
      const c = valueOf(css, name)!;
      expect(contrast(c, onAccent), `${name} ${c}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
