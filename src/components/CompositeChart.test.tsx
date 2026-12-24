import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { CompositeChart, compositeTicks } from './CompositeChart';
import { CHART_TONES } from './Chart';
import type { CompositeChartSeries } from './CompositeChart';
import { readCss } from '../test/readCss';

const css = readCss('components/composite-chart.css');

const categories = ['1月', '2月', '3月'];
const series: CompositeChartSeries[] = [
  { key: 'bar', name: '棒', type: 'bar', data: [10, 20, 30] },
  { key: 'line', name: '線', type: 'line', axis: 'right', data: [1, null, 3] },
  { key: 'area', name: '面', type: 'area', data: [5, 15, 10] },
];

const seriesEl = (container: HTMLElement, key: string) => container.querySelector(`[data-series="${key}"]`);

describe('CompositeChart', () => {
  it('img として描画し、アクセシブルネームと系列名の説明を持つ', () => {
    render(<CompositeChart aria-label="成績" categories={categories} series={series} />);
    const img = screen.getByRole('img', { name: '成績' });
    expect(img).toHaveClass('rgu-composite-chart__svg');
    expect(img).toHaveAccessibleDescription('棒、線、面');
  });

  it('棒・折れ線・面をそれぞれ描き、カテゴリ名を軸に出す', () => {
    const { container } = render(<CompositeChart aria-label="g" categories={categories} series={series} />);
    expect(container.querySelectorAll('[data-series="bar"] .rgu-composite-chart__bar')).toHaveLength(3);
    expect(container.querySelector('[data-series="line"] .rgu-composite-chart__line')).not.toBeNull();
    expect(container.querySelector('path.rgu-composite-chart__area')).not.toBeNull();
    // Points with missing values (null) are not drawn
    expect(container.querySelectorAll('[data-series="line"] .rgu-composite-chart__point')).toHaveLength(2);
    for (const c of categories) expect(screen.getByText(c)).toBeInTheDocument();
  });

  it('点ごとに値の説明（title）を持つ', () => {
    const { container } = render(<CompositeChart aria-label="g" categories={categories} series={series} />);
    expect(container.querySelector('[data-series="bar"] title')).toHaveTextContent('棒 1月: 10');
  });

  it('右軸の系列が表示されているときだけ右の目盛りが出る', () => {
    const { container, rerender } = render(<CompositeChart aria-label="g" categories={categories} series={series} />);
    const labelsWithRight = container.querySelectorAll('text[text-anchor="start"]').length;
    expect(labelsWithRight).toBeGreaterThan(0);
    rerender(<CompositeChart aria-label="g" categories={categories} series={series} hiddenKeys={['line']} />);
    expect(container.querySelectorAll('text[text-anchor="start"]')).toHaveLength(0);
  });

  it('凡例は aria-pressed のボタンで、押すと系列を隠す（非制御）', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CompositeChart aria-label="g" categories={categories} series={series} onHiddenKeysChange={onChange} />,
    );
    const btn = screen.getByRole('button', { name: '棒' });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(seriesEl(container, 'bar')).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith(['bar']);
    fireEvent.click(btn);
    expect(seriesEl(container, 'bar')).not.toBeNull();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('defaultHiddenKeys で初期に隠せる', () => {
    const { container } = render(
      <CompositeChart aria-label="g" categories={categories} series={series} defaultHiddenKeys={['area']} />,
    );
    expect(seriesEl(container, 'area')).toBeNull();
    expect(screen.getByRole('button', { name: '面' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御モードでは hiddenKeys に従い、親が更新するまで変わらない', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CompositeChart aria-label="g" categories={categories} series={series} hiddenKeys={[]} onHiddenKeysChange={onChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: '線' }));
    expect(onChange).toHaveBeenCalledWith(['line']);
    expect(seriesEl(container, 'line')).not.toBeNull();
  });

  it('制御モードで親の状態と結べる', () => {
    function Host() {
      const [hidden, setHidden] = useState<string[]>([]);
      return (
        <CompositeChart aria-label="g" categories={categories} series={series} hiddenKeys={hidden} onHiddenKeysChange={setHidden} />
      );
    }
    const { container } = render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: '線' }));
    expect(seriesEl(container, 'line')).toBeNull();
  });

  it('disabled では凡例が操作できない', () => {
    const onChange = vi.fn();
    render(<CompositeChart aria-label="g" categories={categories} series={series} disabled onHiddenKeysChange={onChange} />);
    const btn = screen.getByRole('button', { name: '棒' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('legend={false} で凡例を出さない', () => {
    render(<CompositeChart aria-label="g" categories={categories} series={series} legend={false} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('負の値は 0 線の下へ伸びる棒になり、全て欠損でも壊れない', () => {
    const { container } = render(
      <CompositeChart
        aria-label="g"
        categories={['a', 'b']}
        series={[
          { key: 'n', name: 'n', data: [-5, 5] },
          { key: 'e', name: 'e', type: 'line', data: [null, null] },
        ]}
      />,
    );
    const rects = container.querySelectorAll('[data-series="n"] .rgu-composite-chart__bar');
    const [neg, pos] = Array.from(rects).map((r) => Number(r.getAttribute('y')));
    expect(neg!).toBeGreaterThan(pos!);
  });

  it('面系列は面の path（data-series-area）と線の g（data-series）で属性を分け、data-series が一意になる', () => {
    const { container } = render(<CompositeChart aria-label="g" categories={categories} series={series} />);
    expect(container.querySelectorAll('[data-series="area"]')).toHaveLength(1);
    expect(seriesEl(container, 'area')!.tagName.toLowerCase()).toBe('g');
    expect(container.querySelector('path[data-series-area="area"]')).toHaveClass('rgu-composite-chart__area');
  });

  it('系列色は Chart と同じ ChartTone を並び順で巡り、tone 指定で上書きできる', () => {
    const many: CompositeChartSeries[] = ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => ({ key: k, name: k, data: [1] }));
    many[1] = { ...many[1]!, tone: 'danger' };
    const { container } = render(<CompositeChart aria-label="g" categories={['x']} series={many} />);
    const toneOfKey = (k: string) => seriesEl(container, k)!.getAttribute('class');
    expect(toneOfKey('a')).toContain('rgu-composite-chart__s--accent');
    expect(toneOfKey('b')).toContain('rgu-composite-chart__s--danger');
    expect(toneOfKey('e')).toContain('rgu-composite-chart__s--muted');
    expect(toneOfKey('f')).toContain('rgu-composite-chart__s--accent');
  });

  it('className と属性を受け渡す', () => {
    const { container } = render(
      <CompositeChart aria-label="g" categories={categories} series={series} className="x" data-testid="cc" />,
    );
    expect(container.firstChild).toHaveClass('rgu-composite-chart', 'x');
    expect(screen.getByTestId('cc')).toBeInTheDocument();
  });
});

describe('compositeTicks（縦軸の目盛り）', () => {
  // Check that the ticks match the original standalone implementation from before converging on the shared niceTicks
  it.each([
    [[10, 20, 30], [0, 10, 20, 30]],
    [[1, 3], [0, 1, 2, 3]],
    [[5, 15, 10], [0, 5, 10, 15]],
    [[-5, 5], [-5, 0, 5]],
    [[12, 90], [0, 50, 100]],
    [[-12, -3], [-15, -10, -5, 0]],
    [[5], [0, 2, 4, 6]],
    [[], [0, 0.5, 1]],
  ])('%j → %j', (values, expected) => {
    expect(compositeTicks(values).map((v) => Number(v.toPrecision(6)))).toEqual(expected);
  });

  it('全値が 0 のときはデータ無しと同じ 0〜1 の軸にする', () => {
    expect(compositeTicks([0, 0])).toEqual([0, 0.5, 1]);
  });
});

describe('CompositeChart の CSS', () => {
  it('系列色を ChartTone と同じ名前で既存の意味色トークンから割り当てる', () => {
    for (const tone of CHART_TONES) expect(css).toContain(`.rgu-composite-chart__s--${tone}`);
    expect(css).toContain('--rgu-cc-tone: var(--rgu-color-accent)');
    expect(css).toContain('--rgu-cc-tone: var(--rgu-color-danger)');
    expect(css).toContain('--rgu-cc-tone: var(--rgu-color-text-muted)');
  });
});
