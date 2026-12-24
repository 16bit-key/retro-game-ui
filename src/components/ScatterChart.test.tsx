import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ScatterChart } from './ScatterChart';
import type { ScatterSeries } from './ScatterChart';

const SERIES: ScatterSeries[] = [
  { name: 'A', points: [{ x: 0, y: 0 }, { x: 10, y: 20, label: '大きい点' }] },
  { name: 'B', points: [{ x: 5, y: 10 }] },
];

const points = () => screen.getAllByRole('button');

describe('ScatterChart', () => {
  it('点の数だけ操作できる点を描き、読み上げ名をもつ', () => {
    render(<ScatterChart aria-label="分布" series={SERIES} />);
    expect(screen.getByRole('group', { name: '分布' })).toBeInTheDocument();
    expect(points()).toHaveLength(3);
    expect(screen.getByRole('button', { name: '大きい点' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'A（0, 0）' })).toBeInTheDocument();
  });

  it('軸の目盛りと軸ラベルを描く', () => {
    const { container } = render(<ScatterChart series={SERIES} xLabel="横" yLabel="縦" />);
    expect(container.querySelectorAll('.rgu-scatter__tick').length).toBeGreaterThan(2);
    expect(screen.getByText('横')).toBeInTheDocument();
    expect(screen.getByText('縦')).toBeInTheDocument();
  });

  it('y が大きい点ほど上に描かれる', () => {
    const { container } = render(<ScatterChart series={[{ name: 'A', points: [{ x: 0, y: 0 }, { x: 1, y: 9 }] }]} />);
    const cy = Array.from(container.querySelectorAll('circle:not(.rgu-scatter__hit)')).map((c) => Number(c.getAttribute('cy')));
    expect(cy[0]).toBeGreaterThan(cy[1]!);
  });

  it('系列ごとに印の形が変わる', () => {
    const { container } = render(<ScatterChart series={SERIES} />);
    expect(container.querySelectorAll('circle:not(.rgu-scatter__hit)')).toHaveLength(2);
    expect(container.querySelectorAll('path')).toHaveLength(1);
  });

  it('点ごとにタッチ用の透明な当たり判定を持つ', () => {
    const { container } = render(<ScatterChart series={SERIES} />);
    expect(container.querySelectorAll('.rgu-scatter__hit')).toHaveLength(3);
  });

  it('NaN の点を挟んでも key が元の番号を指す', () => {
    const onValueChange = vi.fn();
    const series: ScatterSeries[] = [{ name: 'A', points: [{ x: NaN, y: 1 }, { x: 2, y: 2, label: '有効' }] }];
    render(<ScatterChart series={series} value="0-1" onValueChange={onValueChange} />);
    expect(points()).toHaveLength(1);
    const p = screen.getByRole('button', { name: '有効' });
    expect(p).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(p);
    expect(onValueChange).toHaveBeenCalledWith('0-1', series[0]!.points[1], 0);
  });

  it('範囲固定のとき、範囲外の点は描かない', () => {
    render(
      <ScatterChart
        series={[{ name: 'A', points: [{ x: 1, y: 1 }, { x: 500, y: 1 }, { x: 2, y: 2 }] }]}
        xDomain={[0, 10]}
        yDomain={[0, 10]}
      />,
    );
    expect(points()).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'A（500, 1）' })).toBeNull();
  });

  it('空・有限でない値だけでも壊れない', () => {
    const { container } = render(<ScatterChart series={[{ name: 'A', points: [{ x: NaN, y: 1 }] }]} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(container.querySelector('svg')).not.toBeNull();
    render(<ScatterChart series={[]} />);
  });

  it('1 点だけでも軸が作れる', () => {
    render(<ScatterChart series={[{ name: 'A', points: [{ x: 3, y: 3 }] }]} />);
    expect(points()).toHaveLength(1);
  });

  it('xDomain / yDomain で範囲を固定できる', () => {
    const { container } = render(
      <ScatterChart series={[{ name: 'A', points: [{ x: 1, y: 1 }] }]} xDomain={[0, 100]} yDomain={[0, 100]} />,
    );
    const ticks = Array.from(container.querySelectorAll('.rgu-scatter__tick')).map((t) => t.textContent);
    expect(ticks).toContain('100');
  });

  it('非制御: クリックで選択し、aria-pressed と onValueChange に反映される', () => {
    const onValueChange = vi.fn();
    render(<ScatterChart series={SERIES} onValueChange={onValueChange} />);
    fireEvent.click(points()[1]!);
    expect(points()[1]).toHaveAttribute('aria-pressed', 'true');
    expect(points()[0]).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenCalledWith('0-1', SERIES[0]!.points[1], 0);
  });

  it('defaultValue で初期選択できる', () => {
    render(<ScatterChart series={SERIES} defaultValue="1-0" />);
    expect(points()[2]).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御: value が選択を決め、通知だけでは変わらない', () => {
    const onValueChange = vi.fn();
    render(<ScatterChart series={SERIES} value="0-0" onValueChange={onValueChange} />);
    fireEvent.click(points()[2]!);
    expect(onValueChange).toHaveBeenCalledWith('1-0', SERIES[1]!.points[0], 1);
    expect(points()[0]).toHaveAttribute('aria-pressed', 'true');
    expect(points()[2]).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御: 親が更新すると選択が移る', () => {
    function Host() {
      const [v, setV] = useState<string | null>(null);
      return <ScatterChart series={SERIES} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(points()[1]!);
    expect(points()[1]).toHaveAttribute('aria-pressed', 'true');
  });

  it('Tab の入口は 1 点だけ（選択中、無ければ先頭）', () => {
    const { rerender } = render(<ScatterChart series={SERIES} />);
    expect(points().map((p) => p.tabIndex)).toEqual([0, -1, -1]);
    rerender(<ScatterChart series={SERIES} value="0-1" />);
    expect(points().map((p) => p.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('矢印キーで点を移動し、Enter / Space で選ぶ', () => {
    render(<ScatterChart series={SERIES} />);
    points()[0]!.focus();
    fireEvent.keyDown(points()[0]!, { key: 'ArrowRight' });
    expect(points()[1]).toHaveFocus();
    fireEvent.keyDown(points()[1]!, { key: 'End' });
    expect(points()[2]).toHaveFocus();
    fireEvent.keyDown(points()[2]!, { key: 'ArrowLeft' });
    expect(points()[1]).toHaveFocus();
    fireEvent.keyDown(points()[1]!, { key: 'Home' });
    expect(points()[0]).toHaveFocus();
    fireEvent.keyDown(points()[0]!, { key: 'Enter' });
    expect(points()[0]).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(points()[0]!, { key: ' ' });
    fireEvent.keyDown(points()[0]!, { key: 'ArrowUp' });
    expect(points()[0]).toHaveFocus();
  });

  it('disabled では選べず、フォーカス入口にもならない', () => {
    const onValueChange = vi.fn();
    render(<ScatterChart series={SERIES} disabled onValueChange={onValueChange} />);
    fireEvent.click(points()[0]!);
    fireEvent.keyDown(points()[0]!, { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(points().every((p) => p.tabIndex === -1)).toBe(true);
    expect(points()[0]).toHaveAttribute('aria-disabled', 'true');
  });
});
