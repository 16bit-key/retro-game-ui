import { render, screen } from '@testing-library/react';
import { RadialBarChart } from './RadialBarChart';
import { readCss } from '../test/readCss';

const css = readCss('components/radial-bar-chart.css');

const data = [
  { label: 'HP', value: 80 },
  { label: 'MP', value: 25, max: 50 },
  { label: 'EX', value: 150 },
];

const arcs = (c: HTMLElement) => [...c.querySelectorAll('.rgu-radial-bar-chart__arc')];

describe('RadialBarChart', () => {
  it('img ロールとアクセシブルネーム、系列ごとの同心円の弧を描画する', () => {
    const { container } = render(<RadialBarChart aria-label="ステータス" data={data} />);
    expect(screen.getByRole('img', { name: 'ステータス' })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('rgu-radial-bar-chart');
    const radii = arcs(container).map((a) => Number(a.getAttribute('r')));
    expect(radii).toHaveLength(3);
    expect(radii[0]!).toBeGreaterThan(radii[1]!);
    expect(radii[1]!).toBeGreaterThan(radii[2]!);
  });

  it('割合は value／max（系列の max 優先）で、範囲外は丸める', () => {
    const { container } = render(<RadialBarChart aria-label="x" data={data} />);
    expect(arcs(container).map((a) => a.getAttribute('data-percent'))).toEqual(['80', '50', '100']);
    expect(arcs(container)[0]).toHaveAttribute('stroke-dasharray', '80 100');
  });

  it('max が 0 以下・値が不正でも割合 0 になる', () => {
    const { container } = render(
      <RadialBarChart aria-label="x" max={0} data={[{ label: 'A', value: 5 }, { label: 'B', value: NaN, max: 10 }]} />,
    );
    expect(arcs(container).map((a) => a.getAttribute('data-percent'))).toEqual(['0', '0']);
  });

  it('凡例にラベルと値を出し、formatValue で表記を変えられる', () => {
    const { rerender } = render(<RadialBarChart aria-label="x" data={data} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveTextContent('MP');
    expect(items[1]).toHaveTextContent('25／50');
    rerender(<RadialBarChart aria-label="x" data={data} formatValue={(v) => `${v}pt`} />);
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('80pt');
  });

  it('showLegend=false で凡例を出さない', () => {
    render(<RadialBarChart aria-label="x" data={data} showLegend={false} />);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('色味は並び順で循環し、tone で上書きできる', () => {
    const { container } = render(
      <RadialBarChart aria-label="x" data={[{ label: 'A', value: 1 }, { label: 'B', value: 1 }, { label: 'C', value: 1, tone: 'danger' }]} />,
    );
    const rings = [...container.querySelectorAll('.rgu-radial-bar-chart__ring')];
    expect(rings[0]).toHaveClass('rgu-radial-bar-chart__ring--accent');
    expect(rings[1]).toHaveClass('rgu-radial-bar-chart__ring--normal');
    expect(rings[2]).toHaveClass('rgu-radial-bar-chart__ring--danger');
  });

  it('disabled で data-disabled が付く', () => {
    const { container } = render(<RadialBarChart aria-label="x" data={data} disabled />);
    expect(container.firstElementChild).toHaveAttribute('data-disabled', 'true');
  });

  it('CSS はテーマのトークンだけを参照する', () => {
    expect(css).toContain('var(--rgu-gauge-track)');
    expect(css).toContain('var(--rgu-gauge-fill)');
  });
});
