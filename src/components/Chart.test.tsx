import { fireEvent, render, screen } from '@testing-library/react';
import { Chart, niceTicks } from './Chart';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const chartCss = readCss('components/chart.css');

const series = [
  { name: '収入', data: [10, 20, 30] },
  { name: '支出', data: [5, null, 15] },
];
const categories = ['A', 'B', 'C'];

describe('niceTicks', () => {
  it('切りのよい刻みで範囲を覆う', () => {
    expect(niceTicks(0, 100, 5)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(niceTicks(3, 47, 5)).toEqual([0, 10, 20, 30, 40, 50]);
  });

  it('負の値を含む範囲も扱う', () => {
    const t = niceTicks(-15, 40, 5);
    expect(t[0]).toBeLessThanOrEqual(-15);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(40);
    expect(t).toContain(0);
  });

  it('最小と最大が同じ場合も目盛を返す', () => {
    expect(niceTicks(5, 5, 4).length).toBeGreaterThan(1);
  });
});

describe('Chart', () => {
  it('軸の目盛・系列・凡例を描画する', () => {
    const { container } = render(<Chart title="収支" series={series} categories={categories} />);
    expect(container.firstElementChild).toHaveClass('rgu-chart');
    expect(screen.getByRole('group', { name: '収支' })).toBeInTheDocument();
    expect(container.querySelectorAll('.rgu-chart__tick--x')).toHaveLength(3);
    expect(container.querySelectorAll('.rgu-chart__tick--y').length).toBeGreaterThan(2);
    expect(container.querySelectorAll('.rgu-chart__grid').length).toBeGreaterThan(2);
    expect(container.querySelectorAll('.rgu-chart__series')).toHaveLength(2);
    expect(container.querySelectorAll('.rgu-chart__legend-item')).toHaveLength(2);
    expect(screen.getByText('支出')).toBeInTheDocument();
  });

  it('欠測（null）で線が途切れ、点は描かれない', () => {
    const { container } = render(<Chart series={[{ name: 'x', data: [1, null, 3, 4] }]} aria-label="g" />);
    expect(container.querySelectorAll('.rgu-chart__line')).toHaveLength(2);
    expect(container.querySelectorAll('.rgu-chart__point')).toHaveLength(3);
  });

  it('棒グラフは系列×カテゴリ分の棒を描く', () => {
    const { container } = render(<Chart kind="bar" series={series} categories={categories} aria-label="g" />);
    expect(container.firstElementChild).toHaveAttribute('data-kind', 'bar');
    expect(container.querySelectorAll('.rgu-chart__bar')).toHaveLength(5);
    expect(container.querySelectorAll('.rgu-chart__line')).toHaveLength(0);
  });

  it('grid・legend を切れる', () => {
    const { container } = render(<Chart series={series} grid={false} legend={false} aria-label="g" />);
    expect(container.querySelectorAll('.rgu-chart__grid')).toHaveLength(0);
    expect(container.querySelector('.rgu-chart__legend')).toBeNull();
  });

  it('formatY で Y 軸の表示を整形する', () => {
    const { container } = render(<Chart series={series} formatY={(v) => `${v}G`} aria-label="g" />);
    const labels = [...container.querySelectorAll('.rgu-chart__tick--y')].map((n) => n.textContent);
    expect(labels.every((l) => l?.endsWith('G'))).toBe(true);
  });

  it('yMin・yMax で軸を固定できる', () => {
    const { container } = render(<Chart series={series} yMin={0} yMax={100} aria-label="g" />);
    const labels = [...container.querySelectorAll('.rgu-chart__tick--y')].map((n) => n.textContent);
    expect(labels).toContain('0');
    expect(labels).toContain('100');
  });

  it('系列が空でも壊れない', () => {
    const { container } = render(<Chart series={[]} aria-label="g" />);
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('aria-label は枠にだけ付く', () => {
    const { container } = render(<Chart series={series} aria-label="収支" />);
    expect(screen.getByRole('group', { name: '収支' })).toHaveClass('rgu-chart__frame');
    expect(container.firstElementChild).not.toHaveAttribute('aria-label');
  });
});

describe('Chart の操作（非制御）', () => {
  const setup = (props = {}) => {
    const onActiveIndexChange = vi.fn();
    render(
      <Chart
        aria-label="g"
        series={series}
        categories={categories}
        onActiveIndexChange={onActiveIndexChange}
        {...props}
      />,
    );
    return { frame: screen.getByRole('group', { name: 'g' }), onActiveIndexChange };
  };

  it('矢印キーでカテゴリを選び、値を読み上げ欄へ出す', () => {
    const { frame, onActiveIndexChange } = setup();
    fireEvent.keyDown(frame, { key: 'ArrowRight' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(0);
    expect(document.querySelector('.rgu-chart__readout')).toHaveTextContent('A: 収入 10、支出 5');
    fireEvent.keyDown(frame, { key: 'ArrowRight' });
    expect(document.querySelector('.rgu-chart__readout')).toHaveTextContent('B: 収入 20、支出 ―');
    fireEvent.keyDown(frame, { key: 'End' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(frame, { key: 'Home' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(0);
  });

  it('端で止まり、Escape で選択を解除する', () => {
    const { frame, onActiveIndexChange } = setup({ defaultActiveIndex: 2 });
    fireEvent.keyDown(frame, { key: 'ArrowRight' });
    expect(onActiveIndexChange).not.toHaveBeenCalled();
    fireEvent.keyDown(frame, { key: 'Escape' });
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(null);
    expect(document.querySelector('.rgu-chart__readout')).toHaveTextContent('');
  });

  it('選択中のカテゴリにカーソル線と data-active が付く', () => {
    setup({ defaultActiveIndex: 1 });
    expect(document.querySelectorAll('.rgu-chart__cursor')).toHaveLength(1);
    expect(document.querySelectorAll('.rgu-chart__point[data-active]')).toHaveLength(1);
  });

  it('disabled では操作を受け付けず、フォーカスにも入らない', () => {
    const { frame, onActiveIndexChange } = setup({ disabled: true });
    expect(frame).toHaveAttribute('aria-disabled', 'true');
    expect(frame).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(frame, { key: 'ArrowRight' });
    expect(onActiveIndexChange).not.toHaveBeenCalled();
  });
});

describe('Chart の操作（制御）', () => {
  it('activeIndex を渡すと内部状態では動かず、通知だけ出す', () => {
    const onActiveIndexChange = vi.fn();
    const { rerender } = render(
      <Chart aria-label="g" series={series} categories={categories} activeIndex={0} onActiveIndexChange={onActiveIndexChange} />,
    );
    const frame = screen.getByRole('group', { name: 'g' });
    fireEvent.keyDown(frame, { key: 'ArrowRight' });
    expect(onActiveIndexChange).toHaveBeenCalledWith(1);
    expect(document.querySelector('.rgu-chart__readout')).toHaveTextContent('A: 収入 10');
    rerender(
      <Chart aria-label="g" series={series} categories={categories} activeIndex={1} onActiveIndexChange={onActiveIndexChange} />,
    );
    expect(document.querySelector('.rgu-chart__readout')).toHaveTextContent('B: 収入 20');
  });

  it('範囲外の activeIndex は端へ丸める', () => {
    render(<Chart aria-label="g" series={series} categories={categories} activeIndex={99} />);
    expect(document.querySelector('.rgu-chart__readout')).toHaveTextContent('C: 収入 30');
  });
});

describe('Chart の様式（テーマ）', () => {
  it('系列の色調がテーマのトークンへ解決される', () => {
    injectCss(classic16 + chartCss);
    const { container } = render(
      <ThemeProvider theme="classic-16">
        <Chart aria-label="g" series={[{ name: 'a', data: [1, 2], tone: 'danger' }]} />
      </ThemeProvider>,
    );
    const group = container.querySelector('.rgu-chart__series') as HTMLElement;
    expect(group).toHaveClass('rgu-chart__series--danger');
    expect(resolveToken(group, '--rgu-color-danger')).not.toBe('');
  });

  it('CSS が系列の色調を変数で切り替える', () => {
    expect(chartCss).toMatch(/\.rgu-chart__series--danger\s*\{[^}]*--rgu-color-danger/);
    expect(chartCss).toMatch(/\.rgu-chart__line\s*\{[^}]*stroke:\s*var\(--rgu-chart-tone\)/);
  });
});
