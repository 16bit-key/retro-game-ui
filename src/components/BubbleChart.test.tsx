import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { BubbleChart } from './BubbleChart';
import type { BubblePoint } from './BubbleChart';
import { readCss } from '../test/readCss';

const chartCss = readCss('components/bubble-chart.css');

const data: BubblePoint[] = [
  { id: 'a', label: 'ひのくに', x: 10, y: 20, size: 100, series: '北' },
  { id: 'b', label: 'みずのまち', x: 30, y: 60, size: 25, series: '南' },
  { id: 'c', label: 'かぜのむら', x: 50, y: 40, size: 50, series: '北', disabled: true },
  { id: 'd', label: 'つちのしろ', x: 70, y: 80, size: 0, series: '東' },
];

const bubbles = () => screen.getAllByRole('button');
const bubble = (id: string) => screen.getByRole('button', { name: new RegExp(data.find((p) => p.id === id)!.label!) });

describe('BubbleChart', () => {
  it('グループ名つきで描画し、泡をデータ数ぶん出す', () => {
    const { container } = render(<BubbleChart aria-label="まちの分布" data={data} />);
    expect(container.firstElementChild).toHaveClass('rgu-bubble-chart');
    expect(screen.getByRole('group', { name: 'まちの分布' })).toBeInTheDocument();
    expect(bubbles()).toHaveLength(4);
  });

  it('泡の名前に ラベル・x・y・size が入る', () => {
    render(<BubbleChart aria-label="分布" data={data} />);
    expect(bubble('a')).toHaveAccessibleName('ひのくに: x 10, y 20, size 100');
  });

  it('size の面積比で半径が決まる（最大が上限、0 は下限）', () => {
    const { container } = render(<BubbleChart aria-label="分布" data={data} minRadius={4} maxRadius={24} />);
    const r = (id: string) =>
      Number(bubble(id).querySelector('.rgu-bubble-chart__disc')!.getAttribute('r'));
    expect(r('a')).toBeCloseTo(24);
    expect(r('b')).toBeCloseTo(4 + 20 * 0.5); // sqrt(25/100) = 0.5
    expect(r('d')).toBeCloseTo(4);
    expect(container.querySelectorAll('circle')).toHaveLength(8);
  });

  it('系列ごとに色クラスが割り当たり、凡例に系列名が出る', () => {
    const { container } = render(<BubbleChart aria-label="分布" data={data} />);
    expect(bubble('a')).toHaveClass('rgu-bubble-chart__s0');
    expect(bubble('b')).toHaveClass('rgu-bubble-chart__s1');
    expect(bubble('c')).toHaveClass('rgu-bubble-chart__s0');
    expect(bubble('d')).toHaveClass('rgu-bubble-chart__s2');
    const items = container.querySelectorAll('.rgu-bubble-chart__legend-item');
    expect([...items].map((el) => el.textContent)).toEqual(['北', '南', '東']);
  });

  it('系列が無いデータでは凡例を出さない', () => {
    const { container } = render(<BubbleChart aria-label="分布" data={[{ id: 'x', x: 1, y: 1, size: 1 }]} />);
    expect(container.querySelector('.rgu-bubble-chart__legend')).toBeNull();
  });

  it('軸ラベルと目盛り書式を反映する', () => {
    const { container } = render(
      <BubbleChart aria-label="分布" data={data} xLabel="きょり" yLabel="にんずう" formatX={(v) => `${v}km`} />,
    );
    expect(screen.getByText('きょり')).toBeInTheDocument();
    expect(screen.getByText('にんずう')).toBeInTheDocument();
    expect(container.textContent).toContain('0km');
  });

  it('データが空でも落ちない', () => {
    render(<BubbleChart aria-label="分布" data={[]} />);
    expect(screen.getByRole('group', { name: '分布' })).toBeInTheDocument();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  describe('選択（非制御）', () => {
    it('クリックで選択し、同じ泡の再クリックで解除する', () => {
      const onSelectedChange = vi.fn();
      render(<BubbleChart aria-label="分布" data={data} onSelectedChange={onSelectedChange} />);
      fireEvent.click(bubble('a'));
      expect(bubble('a')).toHaveAttribute('aria-pressed', 'true');
      expect(onSelectedChange).toHaveBeenLastCalledWith('a');
      expect(screen.getByRole('group').parentElement!.querySelector('.rgu-bubble-chart__readout')).toHaveTextContent(
        'ひのくに',
      );
      fireEvent.click(bubble('a'));
      expect(bubble('a')).toHaveAttribute('aria-pressed', 'false');
      expect(onSelectedChange).toHaveBeenLastCalledWith(null);
    });

    it('defaultSelected を初期選択にする', () => {
      render(<BubbleChart aria-label="分布" data={data} defaultSelected="b" />);
      expect(bubble('b')).toHaveAttribute('aria-pressed', 'true');
      expect(bubble('b')).toHaveClass('rgu-bubble-chart__bubble--selected');
    });
  });

  describe('選択（制御）', () => {
    it('selected を持ち主に従い、クリックは通知だけ行う', () => {
      const onSelectedChange = vi.fn();
      render(<BubbleChart aria-label="分布" data={data} selected="a" onSelectedChange={onSelectedChange} />);
      fireEvent.click(bubble('b'));
      expect(onSelectedChange).toHaveBeenCalledWith('b');
      expect(bubble('a')).toHaveAttribute('aria-pressed', 'true');
      expect(bubble('b')).toHaveAttribute('aria-pressed', 'false');
    });

    it('利用側が state で持つと選択が追従する', () => {
      function Host() {
        const [sel, setSel] = useState<string | null>(null);
        return <BubbleChart aria-label="分布" data={data} selected={sel} onSelectedChange={setSel} />;
      }
      render(<Host />);
      fireEvent.click(bubble('b'));
      expect(bubble('b')).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('キーボード', () => {
    it('tabIndex は 1 つの泡だけ 0（先頭の有効な泡）', () => {
      render(<BubbleChart aria-label="分布" data={data} />);
      expect(bubbles().filter((el) => el.getAttribute('tabindex') === '0')).toEqual([bubble('a')]);
    });

    it('矢印キーで次の有効な泡へ移る（無効はとばす・端で止まる）', () => {
      render(<BubbleChart aria-label="分布" data={data} />);
      bubble('a').focus();
      fireEvent.keyDown(bubble('a'), { key: 'ArrowRight' });
      expect(bubble('b')).toHaveFocus();
      fireEvent.keyDown(bubble('b'), { key: 'ArrowDown' });
      expect(bubble('d')).toHaveFocus();
      fireEvent.keyDown(bubble('d'), { key: 'ArrowRight' });
      expect(bubble('d')).toHaveFocus();
      fireEvent.keyDown(bubble('d'), { key: 'ArrowLeft' });
      expect(bubble('b')).toHaveFocus();
      expect(bubble('b')).toHaveAttribute('tabindex', '0');
    });

    it('Home／End で先頭・末尾の有効な泡へ移る', () => {
      render(<BubbleChart aria-label="分布" data={data} />);
      bubble('b').focus();
      fireEvent.keyDown(bubble('b'), { key: 'End' });
      expect(bubble('d')).toHaveFocus();
      fireEvent.keyDown(bubble('d'), { key: 'Home' });
      expect(bubble('a')).toHaveFocus();
    });

    it('Enter／Space で選択を切り替える', () => {
      render(<BubbleChart aria-label="分布" data={data} />);
      fireEvent.keyDown(bubble('a'), { key: 'Enter' });
      expect(bubble('a')).toHaveAttribute('aria-pressed', 'true');
      fireEvent.keyDown(bubble('a'), { key: ' ' });
      expect(bubble('a')).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('無効', () => {
    it('個別に無効な泡は選べず aria-disabled になる', () => {
      const onSelectedChange = vi.fn();
      render(<BubbleChart aria-label="分布" data={data} onSelectedChange={onSelectedChange} />);
      expect(bubble('c')).toHaveAttribute('aria-disabled', 'true');
      expect(bubble('c')).toHaveAttribute('tabindex', '-1');
      fireEvent.click(bubble('c'));
      fireEvent.keyDown(bubble('c'), { key: 'Enter' });
      expect(onSelectedChange).not.toHaveBeenCalled();
    });

    it('disabled で全体が操作不可になり、どの泡も tab 停止点にならない', () => {
      const onSelectedChange = vi.fn();
      const { container } = render(
        <BubbleChart aria-label="分布" data={data} disabled onSelectedChange={onSelectedChange} />,
      );
      expect(container.firstElementChild).toHaveAttribute('aria-disabled', 'true');
      expect(container.firstElementChild).toHaveClass('rgu-bubble-chart--disabled');
      for (const el of bubbles()) {
        expect(el).toHaveAttribute('aria-disabled', 'true');
        expect(el).toHaveAttribute('tabindex', '-1');
      }
      fireEvent.click(bubble('a'));
      expect(onSelectedChange).not.toHaveBeenCalled();
    });
  });

  it('className と HTML 属性を外側の要素へ渡す', () => {
    const { container } = render(<BubbleChart aria-label="分布" data={data} className="extra" data-testid="chart" />);
    expect(container.firstElementChild).toHaveClass('rgu-bubble-chart', 'extra');
    expect(screen.getByTestId('chart')).toBe(container.firstElementChild);
  });
});

describe('bubble-chart.css', () => {
  it('系列色・選択・焦点がトークン参照で書かれている', () => {
    expect(chartCss).toContain('var(--rgu-chart-series-1)');
    expect(chartCss).toContain('var(--rgu-chart-series-4)');
    expect(chartCss).toMatch(/bubble--selected[^{]*\{[^}]*var\(--rgu-color-accent\)/);
    expect(chartCss).toMatch(/:focus-visible[^{]*\{[^}]*var\(--rgu-chart-focus-dash\)/);
  });
});
