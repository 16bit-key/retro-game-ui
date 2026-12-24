import { render, screen } from '@testing-library/react';
import { ViolinChart } from './ViolinChart';
import type { ViolinItem } from './ViolinChart';

const a: ViolinItem = { label: 'A', values: [10, 20, 30, 40, 50] };
const b: ViolinItem = { label: 'B', values: [40, 45, 50, 55, 60, 90] };
const empty: ViolinItem = { label: 'C', values: [] };

describe('ViolinChart', () => {
  it('見出しが ReactNode でも、群の名前として読み上げに残る', () => {
    render(<ViolinChart data={[{ label: <b>せんし</b>, values: [1, 2, 3] }]} />);
    expect(screen.getByRole('listitem')).toHaveAccessibleName('せんし');
  });

  it('群ごとに listitem を出し、件数と四分位を読み上げ文にする', () => {
    render(<ViolinChart data={[a, b]} aria-label="分布" />);
    expect(screen.getByRole('list', { name: '分布' })).toHaveClass('rgu-violin-chart');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAccessibleName('A');
    expect(items[0]).toHaveAccessibleDescription('5 件、最小 10、第1四分位 20、中央値 30、第3四分位 40、最大 50');
    expect(items[1]).toHaveAccessibleName('B');
  });

  it('群ごとに左右対称の形を描き、中央値と四分位の線を重ねる', () => {
    const { container } = render(<ViolinChart data={[a]} domain={[0, 100]} />);
    expect(container.querySelectorAll('.rgu-violin-chart__shape')).toHaveLength(1);
    expect(container.querySelector('.rgu-violin-chart__median')).toHaveAttribute('y1', '70');
    const range = container.querySelector('.rgu-violin-chart__range')!;
    expect(range).toHaveAttribute('y1', '80');
    expect(range).toHaveAttribute('y2', '60');
    const d = container.querySelector('.rgu-violin-chart__shape')!.getAttribute('d')!;
    const xs = d.slice(1, -1).split('L').map((p) => Number(p.split(',')[0]));
    const half = xs.length / 2;
    xs.slice(0, half).forEach((x, i) => {
      // The points on the right and the left points in reverse order are symmetric about the center line 50
      expect(x - 50).toBeCloseTo(50 - (xs[xs.length - 1 - i] ?? 0), 6);
    });
  });

  it('値の集まる高さで形が太くなる', () => {
    const { container } = render(
      <ViolinChart data={[{ label: 'X', values: [50, 50, 50, 52, 48, 10, 90] }]} domain={[0, 100]} resolution={20} />,
    );
    const d = container.querySelector('.rgu-violin-chart__shape')!.getAttribute('d')!;
    const pts = d.slice(1, -1).split('L').map((p) => p.split(',').map(Number));
    const rightSide = pts.slice(0, pts.length / 2);
    const widthAt = (y: number) => (rightSide.find((p) => p[1] === y)?.[0] ?? Number.NaN) - 50;
    expect(widthAt(50)).toBeGreaterThan(widthAt(20));
  });

  it('空の群は形を描かず「データなし」と読み上げる', () => {
    const { container } = render(<ViolinChart data={[a, empty]} />);
    expect(container.querySelectorAll('.rgu-violin-chart__shape')).toHaveLength(1);
    expect(screen.getAllByRole('listitem')[1]).toHaveAccessibleDescription('データなし');
  });

  it('数でない値は無視する', () => {
    render(<ViolinChart data={[{ label: 'N', values: [1, Number.NaN, 3] }]} />);
    expect(screen.getByRole('listitem')).toHaveAccessibleDescription(expect.stringContaining('2 件'));
  });

  it('showAxis=false で軸を出さず、formatValue を軸と読み上げに使う', () => {
    const { container, rerender } = render(<ViolinChart data={[a]} formatValue={(v) => `${v}点`} />);
    expect(container.querySelector('.rgu-violin-chart__axis')).toHaveTextContent('50点10点');
    expect(screen.getByRole('listitem')).toHaveAccessibleDescription(expect.stringContaining('中央値 30点'));
    rerender(<ViolinChart data={[a]} showAxis={false} />);
    expect(container.querySelector('.rgu-violin-chart__axis')).toBeNull();
  });

  it('describe で読み上げ文を差し替え、className と属性を受ける', () => {
    render(
      <ViolinChart
        data={[a]}
        describe={(item, s) => `群 ${s.count} 件`}
        className="extra"
        data-testid="v"
      />,
    );
    expect(screen.getByTestId('v')).toHaveClass('rgu-violin-chart', 'extra');
    expect(screen.getByRole('listitem')).toHaveAccessibleName('A');
    expect(screen.getByRole('listitem')).toHaveAccessibleDescription('群 5 件');
  });

  it('全値が同じでも、範囲 0 でも壊れない', () => {
    const { container } = render(<ViolinChart data={[{ label: 'S', values: [5, 5, 5] }]} />);
    expect(container.querySelector('.rgu-violin-chart__shape')!.getAttribute('d')).not.toContain('NaN');
  });
});
