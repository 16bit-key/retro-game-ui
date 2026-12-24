import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { RadarChart } from './RadarChart';
import { readCss } from '../test/readCss';

const css = readCss('components/radar-chart.css');

const axes = [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }];

describe('RadarChart', () => {
  it('img として描画し、アクセシブルネームと値の説明を持つ', () => {
    render(<RadarChart aria-label="ステータス" axes={axes} series={[{ name: 'S1', values: [10, 20, 30, 40] }]} />);
    const img = screen.getByRole('img', { name: 'ステータス' });
    expect(img).toHaveAccessibleDescription('S1: A 10、B 20、C 30、D 40');
  });

  it('aria-label を省略しても軸と系列から既定のアクセシブルネームを持つ', () => {
    render(<RadarChart axes={axes} series={[{ name: 'S1', values: [10, 20, 30, 40] }]} />);
    expect(screen.getByRole('img', { name: 'レーダーチャート（A・B・C・D）: S1' })).toBeInTheDocument();
  });

  it('軸の数だけ軸線とラベルを描き、目盛りの本数は levels に従う', () => {
    const { container } = render(<RadarChart axes={axes} series={[]} levels={3} />);
    expect(container.querySelectorAll('.rgu-radar__axis')).toHaveLength(4);
    expect(container.querySelectorAll('.rgu-radar__label')).toHaveLength(4);
    expect(container.querySelectorAll('.rgu-radar__grid')).toHaveLength(3);
  });

  it('系列ごとに多角形と点を描き、系列色は 4 色を巡回する', () => {
    const series = Array.from({ length: 5 }, (_, i) => ({ name: `S${i}`, values: [1, 2, 3, 4] }));
    const { container } = render(<RadarChart axes={axes} series={series} />);
    const groups = container.querySelectorAll('.rgu-radar__series');
    expect(groups).toHaveLength(5);
    expect(groups[0]).toHaveClass('rgu-radar__series--1');
    expect(groups[4]).toHaveClass('rgu-radar__series--1');
    expect(groups[3]).toHaveClass('rgu-radar__series--4');
    expect(groups[0]!.querySelectorAll('.rgu-radar__dot')).toHaveLength(4);
  });

  it('値は 0〜max に丸められ、max 値は外周、0 は中心の座標になる', () => {
    const { container } = render(
      <RadarChart axes={axes} series={[{ name: 'S', values: [100, 999, -5, Number.NaN] }]} />,
    );
    const dots = [...container.querySelectorAll('.rgu-radar__dot')];
    const at = (i: number) => [Number(dots[i]!.getAttribute('cx')), Number(dots[i]!.getAttribute('cy'))];
    expect(at(0)).toEqual([120, 40]); // first axis points straight up, on the outer ring
    expect(at(1)[0]).toBeCloseTo(200); // values over max are clamped to the outer ring
    expect(at(2)).toEqual([120, 120]); // negative values go to the center
    expect(at(3)).toEqual([120, 120]); // non-numeric values go to the center
  });

  it('軸ごとの max と全体の max を使い分ける', () => {
    const { container } = render(
      <RadarChart
        axes={[{ label: 'A', max: 10 }, { label: 'B' }, { label: 'C' }]}
        series={[{ name: 'S', values: [10, 0, 0] }]}
        max={50}
      />,
    );
    const dot = container.querySelector('.rgu-radar__dot')!;
    expect(dot.getAttribute('cy')).toBe('40');
  });

  it('軸が 3 本未満のときは多角形を描かない', () => {
    const { container } = render(
      <RadarChart axes={[{ label: 'A' }, { label: 'B' }]} series={[{ name: 'S', values: [1, 2] }]} />,
    );
    expect(container.querySelector('.rgu-radar__area')).toBeNull();
    expect(container.querySelector('.rgu-radar__grid')).toBeNull();
  });

  it('凡例は系列が 2 つ以上で既定表示、legend で上書きできる', () => {
    const two = [
      { name: 'one', values: [1, 2, 3, 4] },
      { name: 'two', values: [4, 3, 2, 1] },
    ];
    const { container, rerender } = render(<RadarChart axes={axes} series={two} />);
    expect(screen.getByText('two')).toBeInTheDocument();
    expect(container.querySelectorAll('.rgu-radar__legend-item')).toHaveLength(2);
    rerender(<RadarChart axes={axes} series={two} legend={false} />);
    expect(container.querySelector('.rgu-radar__legend')).toBeNull();
    rerender(<RadarChart axes={axes} series={[two[0]!]} />);
    expect(container.querySelector('.rgu-radar__legend')).toBeNull();
    rerender(<RadarChart axes={axes} series={[two[0]!]} legend />);
    expect(container.querySelector('.rgu-radar__legend')).not.toBeNull();
  });

  it('className と他の属性を外側に渡す', () => {
    const { container } = render(<RadarChart axes={axes} series={[]} className="x" data-testid="r" />);
    expect(container.firstElementChild).toHaveClass('rgu-radar', 'x');
    expect(screen.getByTestId('r')).toBeInTheDocument();
  });

  it('CSS は専用トークンを参照する', () => {
    expect(css).toContain('var(--rgu-radar-series-1)');
    expect(css).toContain('var(--rgu-radar-grid)');
  });

  it('全テーマが --rgu-radar-* トークンを定義している', () => {
    const required = [
      'grid',
      'grid-fill',
      'grid-width',
      'line-width',
      'area-opacity',
      'series-1',
      'series-2',
      'series-3',
      'series-4',
    ];
    const themes = readdirSync(join(process.cwd(), 'src/styles/themes')).filter((f) => f.endsWith('.css'));
    expect(themes.length).toBeGreaterThanOrEqual(14);
    for (const theme of themes) {
      const themeCss = readCss(`themes/${theme}`);
      for (const name of required) {
        expect(themeCss, `${theme} に --rgu-radar-${name} が無い`).toMatch(new RegExp(`--rgu-radar-${name}:`));
      }
    }
  });
});
