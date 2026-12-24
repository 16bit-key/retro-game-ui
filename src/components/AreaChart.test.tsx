import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { AreaChart } from './AreaChart';
import { readCss } from '../test/readCss';

const labels = ['月', '火', '水'];
const series = [
  { name: 'A', data: [10, 20, 30] },
  { name: 'B', data: [5, 5, 10] },
];

const plot = () => screen.getByRole('group', { name: 'きろく' });

// jsdom has no PointerEvent, so coordinates and pointerType are dropped. Provide a minimal substitute built on MouseEvent.
beforeAll(() => {
  if (typeof window.PointerEvent === 'undefined') {
    class PointerEventShim extends MouseEvent {
      pointerType: string;
      constructor(type: string, init: MouseEventInit & { pointerType?: string } = {}) {
        super(type, init);
        this.pointerType = init.pointerType ?? 'mouse';
      }
    }
    vi.stubGlobal('PointerEvent', PointerEventShim);
  }
});

describe('AreaChart', () => {
  it('group に名前を付け、系列ごとに面と線を描く', () => {
    const { container } = render(<AreaChart aria-label="きろく" labels={labels} series={series} />);
    expect(container.firstElementChild).toHaveClass('rgu-area-chart');
    expect(plot()).toHaveAttribute('aria-roledescription', '面グラフ');
    expect(container.querySelectorAll('.rgu-area-chart__area')).toHaveLength(2);
    expect(container.querySelectorAll('.rgu-area-chart__line')).toHaveLength(2);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('凡例に系列名を出し、showLegend=false で消える', () => {
    const { rerender } = render(<AreaChart aria-label="きろく" labels={labels} series={series} />);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['A', 'B']);
    rerender(<AreaChart aria-label="きろく" labels={labels} series={series} showLegend={false} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('縦軸の上限は切りの良い値に切り上がり、格子は showGrid=false で消える', () => {
    const { container, rerender } = render(<AreaChart aria-label="きろく" labels={labels} series={series} />);
    expect(container.querySelector('.rgu-area-chart__yaxis')?.textContent).toContain('50');
    expect(container.querySelectorAll('.rgu-area-chart__grid')).toHaveLength(5);
    rerender(<AreaChart aria-label="きろく" labels={labels} series={series} showGrid={false} />);
    expect(container.querySelector('.rgu-area-chart__yaxis')).toBeNull();
    expect(container.querySelectorAll('.rgu-area-chart__grid')).toHaveLength(0);
  });

  it('積み上げでは上限が合計に合わせて上がる', () => {
    const { container } = render(<AreaChart aria-label="きろく" labels={labels} series={series} stacked />);
    expect(container.querySelector('.rgu-area-chart--stacked')).not.toBeNull();
    // The maximum total is 40 → upper bound 50
    expect(container.querySelector('.rgu-area-chart__yaxis')?.textContent).toContain('50');
  });

  it('step では頂点が増える（階段状）', () => {
    const lineD = (curve: 'linear' | 'step') => {
      const { container, unmount } = render(
        <AreaChart aria-label="きろく" labels={labels} series={series.slice(0, 1)} curve={curve} />,
      );
      const d = container.querySelector('.rgu-area-chart__line')!.getAttribute('d')!;
      unmount();
      return d.split('L').length;
    };
    expect(lineD('step')).toBeGreaterThan(lineD('linear'));
  });

  it('不正な値（NaN・負）は 0 として扱い、データ無しでも壊れない', () => {
    const { container } = render(
      <AreaChart aria-label="きろく" labels={labels} series={[{ name: 'A', data: [Number.NaN, -3] }]} />,
    );
    expect(container.querySelector('.rgu-area-chart__line')!.getAttribute('d')).not.toContain('NaN');
    const empty = render(<AreaChart aria-label="からっぽ" labels={[]} series={[]} />);
    expect(empty.container.querySelectorAll('path')).toHaveLength(0);
  });

  it('非制御: 矢印キーで注目が動き、値が読み出される', () => {
    const onActiveIndexChange = vi.fn();
    render(<AreaChart aria-label="きろく" labels={labels} series={series} onActiveIndexChange={onActiveIndexChange} />);
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByText('A: 10')).toBeInTheDocument();
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    expect(screen.getByText('A: 20')).toBeInTheDocument();
    fireEvent.keyDown(plot(), { key: 'End' });
    expect(screen.getByText('B: 10')).toBeInTheDocument();
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(plot(), { key: 'Home' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(plot(), { key: 'Escape' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByText('A: 10')).toBeNull();
  });

  it('注目なしで ArrowLeft を押すと最後の項目へ', () => {
    render(<AreaChart aria-label="きろく" labels={labels} series={series} />);
    fireEvent.keyDown(plot(), { key: 'ArrowLeft' });
    expect(screen.getByText('A: 30')).toBeInTheDocument();
  });

  it('defaultActiveIndex で初期の注目を指定できる', () => {
    render(<AreaChart aria-label="きろく" labels={labels} series={series} defaultActiveIndex={1} />);
    expect(screen.getByText('A: 20')).toBeInTheDocument();
  });

  it('formatValue が読み出しに使われる', () => {
    render(
      <AreaChart aria-label="きろく" labels={labels} series={series} defaultActiveIndex={0} formatValue={(v) => `${v}体`} />,
    );
    expect(screen.getByText('A: 10体')).toBeInTheDocument();
  });

  it('制御: activeIndex の持ち主は利用側', () => {
    function Controlled() {
      const [i, setI] = useState<number | null>(2);
      return <AreaChart aria-label="きろく" labels={labels} series={series} activeIndex={i} onActiveIndexChange={setI} />;
    }
    render(<Controlled />);
    expect(screen.getByText('A: 30')).toBeInTheDocument();
    fireEvent.keyDown(plot(), { key: 'ArrowLeft' });
    expect(screen.getByText('A: 20')).toBeInTheDocument();
  });

  it('制御: 利用側が更新しなければ注目は動かない', () => {
    const onActiveIndexChange = vi.fn();
    render(
      <AreaChart aria-label="きろく" labels={labels} series={series} activeIndex={0} onActiveIndexChange={onActiveIndexChange} />,
    );
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    expect(onActiveIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText('A: 10')).toBeInTheDocument();
  });

  const withRect = (el: HTMLElement) => {
    el.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 10, right: 100, bottom: 10, x: 0, y: 0, toJSON: () => ({}) });
    return el;
  };

  it('ポインタ（マウス）の位置で注目が決まり、離れると外れる', () => {
    const onPointerMove = vi.fn();
    render(<AreaChart aria-label="きろく" labels={labels} series={series} onPointerMove={onPointerMove} />);
    const el = withRect(plot());
    fireEvent.pointerMove(el, { clientX: 100, pointerType: 'mouse' });
    expect(screen.getByText('A: 30')).toBeInTheDocument();
    fireEvent.pointerMove(el, { clientX: 0, pointerType: 'mouse' });
    expect(screen.getByText('A: 10')).toBeInTheDocument();
    expect(onPointerMove).toHaveBeenCalledTimes(2);
    fireEvent.pointerLeave(el, { pointerType: 'mouse' });
    expect(screen.queryByText('A: 10')).toBeNull();
  });

  it('タッチ: 触れた位置で注目し、指を離しても読み出しは残る', () => {
    render(<AreaChart aria-label="きろく" labels={labels} series={series} />);
    const el = withRect(plot());
    fireEvent.pointerDown(el, { clientX: 50, pointerType: 'touch' });
    expect(screen.getByText('A: 20')).toBeInTheDocument();
    fireEvent.pointerMove(el, { clientX: 100, pointerType: 'touch' });
    expect(screen.getByText('A: 30')).toBeInTheDocument();
    fireEvent.pointerLeave(el, { pointerType: 'touch' });
    expect(screen.getByText('A: 30')).toBeInTheDocument();
  });

  it('disabled: フォーカス不可・操作を受けず、注目も出さない', () => {
    const onActiveIndexChange = vi.fn();
    const { container } = render(
      <AreaChart
        aria-label="きろく"
        labels={labels}
        series={series}
        disabled
        defaultActiveIndex={1}
        onActiveIndexChange={onActiveIndexChange}
      />,
    );
    // The disabled state goes on the role="group" element itself (conveyed to assistive technology as the group's state)
    expect(plot()).toHaveAttribute('aria-disabled', 'true');
    expect(container.firstElementChild).not.toHaveAttribute('aria-disabled');
    expect(plot()).not.toHaveAttribute('tabindex');
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    withRect(plot());
    fireEvent.pointerDown(plot(), { clientX: 100, pointerType: 'touch' });
    fireEvent.pointerMove(plot(), { clientX: 100, pointerType: 'mouse' });
    expect(onActiveIndexChange).not.toHaveBeenCalled();
    expect(screen.queryByText('A: 20')).toBeNull();
  });

  it('height と className・任意属性を渡せる', () => {
    const { container } = render(
      <AreaChart aria-label="きろく" labels={labels} series={series} height={200} className="x" data-testid="t" />,
    );
    expect(container.firstElementChild).toHaveClass('rgu-area-chart', 'x');
    expect(screen.getByTestId('t')).toBe(container.firstElementChild);
    expect(plot()).toHaveStyle({ height: '200px' });
  });
});

describe('area-chart.css', () => {
  const css = readCss('components/area-chart.css');

  it('フォーカス表示は枠の内側線＋アクセント色の流儀', () => {
    expect(css).toMatch(/\.rgu-area-chart__plot:focus-visible\s*\{[^}]*var\(--rgu-color-accent\)/);
  });

  it('系列の色と線種はテーマのトークンを参照する', () => {
    for (let i = 1; i <= 4; i += 1) {
      expect(css).toContain(`var(--rgu-chart-series-${i})`);
      expect(css).toContain(`var(--rgu-chart-series-${i}-dash)`);
    }
  });

  it('格子線の濃さは格子専用のトークンを使い、面の塗りの濃さを流用しない', () => {
    const grid = css.match(/\.rgu-area-chart__grid\s*\{([^}]*)\}/)![1]!;
    expect(grid).toContain('stroke-opacity: var(--rgu-chart-grid-opacity)');
    expect(grid).not.toContain('--rgu-chart-fill-opacity');
  });

  it('凡例の見本の線に系列の線種が当たる', () => {
    expect(css).toMatch(/\.rgu-area-chart__swatch-line\s*\{[^}]*stroke-dasharray:\s*var\(--rgu-chart-series-dash\)/);
  });
});

describe('AreaChart の凡例の見本（mono-4）', () => {
  const css = readCss('components/area-chart.css');
  const mono4 = readCss('themes/mono-4.css');
  const token = (src: string, name: string) => src.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]?.trim();
  // Resolve the custom properties applied by the swatch's series-number class down to the theme's values
  const resolveFor = (seriesNo: number, prop: 'color' | 'dash') => {
    const rule = css.match(new RegExp(`\\.rgu-area-chart__series--${seriesNo}\\s*\\{([^}]*)\\}`))![1]!;
    const ref = token(rule, `--rgu-chart-series-${prop}`)!.match(/var\((--[\w-]+)\)/)![1]!;
    return token(mono4, ref);
  };

  it('系列1と3は同色だが、見本の線は線種で見分けられる', () => {
    render(
      <AreaChart
        aria-label="きろく"
        labels={labels}
        series={[
          { name: 'A', data: [1, 2, 3] },
          { name: 'B', data: [1, 2, 3] },
          { name: 'C', data: [1, 2, 3] },
          { name: 'D', data: [1, 2, 3] },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    const swatchOf = (i: number) => items[i]!.querySelector('.rgu-area-chart__swatch')!;
    // The swatch has a series-number class and draws inside it a line that gets the line style
    expect(swatchOf(0)).toHaveClass('rgu-area-chart__series--1');
    expect(swatchOf(2)).toHaveClass('rgu-area-chart__series--3');
    for (const i of [0, 2]) expect(swatchOf(i).querySelector('.rgu-area-chart__swatch-line')).not.toBeNull();
    // In mono-4 the colors are the same but the line styles differ → the swatch looks different
    expect(resolveFor(1, 'color')).toBe(resolveFor(3, 'color'));
    expect(resolveFor(1, 'dash')).not.toBe(resolveFor(3, 'dash'));
    expect(resolveFor(2, 'color')).toBe(resolveFor(4, 'color'));
    expect(resolveFor(2, 'dash')).not.toBe(resolveFor(4, 'dash'));
  });
});
