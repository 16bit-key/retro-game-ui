import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCss } from '../test/readCss';
import { THEMES } from '../theme/ThemeProvider';

// All themes have the same set of tokens (detects missing or extra tokens when a theme is added).
const themeFiles = readdirSync(join(process.cwd(), 'src/styles/themes'))
  .filter((f) => f.endsWith('.css'))
  .sort();

const tokenNames = (css: string) =>
  new Set(
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--rgu-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!),
  );

const themes = themeFiles.map((file) => {
  const css = readCss(`themes/${file}`);
  return { file, id: file.replace(/\.css$/, ''), css, tokens: tokenNames(css) };
});

describe('テーマの完全性', () => {
  const reference = themes.find((t) => t.id === 'classic-16');

  it('基準テーマ（classic-16）が存在する', () => {
    expect(reference).toBeDefined();
  });

  for (const theme of themes) {
    it(`${theme.file} のトークン名の集合が classic-16 と一致する`, () => {
      expect([...theme.tokens].sort()).toEqual([...reference!.tokens].sort());
    });

    it(`${theme.file} のセレクタがファイル名と同じテーマ id を指す`, () => {
      expect(theme.css).toContain(`[data-rgu-theme='${theme.id}']`);
    });
  }

  it('THEMES 定数とテーマファイルの集合が一致する', () => {
    expect([...THEMES].sort()).toEqual(themes.map((t) => t.id).sort());
  });

  it('mono-4 の色は 4 階調（とその半透明）だけで構成されている', () => {
    const palette = new Set(['#0f380f', '#306230', '#8bac0f', '#9bbc0f']);
    const css = readCss('themes/mono-4.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const hexes = [...css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toLowerCase());
    expect(hexes.length).toBeGreaterThan(0);
    for (const hex of hexes) expect(palette.has(hex)).toBe(true);
    // For rgba, only a translucent version of the darkest color (15, 56, 15) is allowed
    for (const m of css.matchAll(/rgba?\(([^)]*)\)/g)) {
      expect(m[1]!.split(',').slice(0, 3).map((v) => v.trim())).toEqual(['15', '56', '15']);
    }
  });

  it('pastel-16 の角丸は収録テーマの中で最も大きい', () => {
    const radius = (id: string) => {
      const css = themes.find((t) => t.id === id)!.css;
      const m = css.match(/--rgu-radius:\s*([0-9.]+)(px)?\s*;/);
      return Number(m![1]);
    };
    const pastel = radius('pastel-16');
    for (const theme of themes) {
      if (theme.id !== 'pastel-16') expect(radius(theme.id)).toBeLessThan(pastel);
    }
  });

  it('Chart の目盛線に使うトークンの値が、全テーマで背景色と同じ値でない', () => {
    const chartCss = readCss('components/chart.css');
    const rule = chartCss.match(/\.rgu-chart__grid\s*\{([^}]*)\}/);
    const token = rule![1]!.match(/stroke:\s*var\((--rgu-[a-z0-9-]+)\)/)?.[1];
    expect(token).toBeDefined();
    const valueOf = (css: string, name: string) =>
      css.replace(/\/\*[\s\S]*?\*\//g, '').match(new RegExp(`${name}\\s*:\\s*([^;]+);`))?.[1]?.trim().toLowerCase();
    for (const theme of themes) {
      const bg = valueOf(theme.css, '--rgu-color-bg');
      const line = valueOf(theme.css, token!);
      expect(bg, `${theme.id} の背景色`).toBeDefined();
      expect(line, `${theme.id} の ${token}`).toBeDefined();
      expect(line, `${theme.id} で目盛線が背景と同色`).not.toBe(bg);
    }
  });

  it('全テーマが styles.css と styles-core.css の両方に読み込まれている', () => {
    for (const entry of ['index.css', 'core.css']) {
      const css = readCss(entry);
      for (const theme of themes) {
        expect(css).toContain(`@import './themes/${theme.file}';`);
      }
    }
  });
});
