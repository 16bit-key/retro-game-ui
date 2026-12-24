import { render, screen } from '@testing-library/react';
import { BoxPlot } from './BoxPlot';
import type { BoxPlotItem } from './BoxPlot';

const a: BoxPlotItem = { label: 'A', min: 0, q1: 25, median: 50, q3: 75, max: 100 };
const b: BoxPlotItem = { label: 'B', min: 20, q1: 30, median: 40, q3: 60, max: 80, outliers: [10] };
const data = [a, b];

describe('BoxPlot', () => {
  it('行ごとに listitem を出し、見出し付きの五数要約を名前にする', () => {
    render(<BoxPlot data={data} aria-label="分布" />);
    expect(screen.getByRole('list', { name: '分布' })).toHaveClass('rgu-box-plot');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAccessibleName('A：最小 0、第1四分位 25、中央値 50、第3四分位 75、最大 100');
    expect(items[1]).toHaveAccessibleName(expect.stringMatching(/^B：.*外れ値 10$/));
  });

  it('箱・中央値・ひげを範囲に対する割合で配置する', () => {
    const { container } = render(<BoxPlot data={[a]} />);
    const box = container.querySelector('.rgu-box-plot__box') as HTMLElement;
    expect(box.style.left).toBe('25%');
    expect(box.style.width).toBe('50%');
    expect((container.querySelector('.rgu-box-plot__median') as HTMLElement).style.left).toBe('50%');
    const whisker = container.querySelector('.rgu-box-plot__whisker') as HTMLElement;
    expect(whisker.style.left).toBe('0%');
    expect(whisker.style.width).toBe('100%');
  });

  it('domain 指定で範囲を固定し、範囲外の値は端に丸める', () => {
    const { container } = render(<BoxPlot data={[b]} domain={[0, 200]} />);
    expect((container.querySelector('.rgu-box-plot__median') as HTMLElement).style.left).toBe('20%');
    const clipped = render(<BoxPlot data={[a]} domain={[0, 50]} />).container;
    const caps = clipped.querySelectorAll('.rgu-box-plot__cap');
    expect((caps[1] as HTMLElement).style.left).toBe('100%');
  });

  it('外れ値を点で描く', () => {
    const { container } = render(<BoxPlot data={[b]} />);
    expect(container.querySelectorAll('.rgu-box-plot__outlier')).toHaveLength(1);
  });

  it('軸の両端の値を表示し、showAxis=false で消せる', () => {
    const { container, rerender } = render(<BoxPlot data={data} formatValue={(v) => `${v}pt`} />);
    expect(container.querySelector('.rgu-box-plot__axis')).toHaveTextContent('0pt100pt');
    rerender(<BoxPlot data={data} showAxis={false} />);
    expect(container.querySelector('.rgu-box-plot__axis')).toBeNull();
  });

  it('describe で読み上げ文を差し替えられる', () => {
    render(<BoxPlot data={[a]} describe={(d) => `中央値は${d.median}`} />);
    expect(screen.getByRole('listitem')).toHaveAccessibleName('中央値は50');
  });

  it('見出しが ReactNode のときは aria-labelledby で名前に含める', () => {
    render(<BoxPlot data={[{ ...a, label: <b>せんし</b> }]} />);
    expect(screen.getByRole('listitem')).toHaveAccessibleName(
      'せんし 最小 0、第1四分位 25、中央値 50、第3四分位 75、最大 100',
    );
  });

  it('domain を逆順に渡しても昇順に直して配置する', () => {
    const { container } = render(<BoxPlot data={[a]} domain={[100, 0]} />);
    expect((container.querySelector('.rgu-box-plot__median') as HTMLElement).style.left).toBe('50%');
    expect(container.querySelector('.rgu-box-plot__axis')).toHaveTextContent('0100');
  });

  it('データが空でも壊れない。幅 0 の範囲では 0% に置く', () => {
    const { container, rerender } = render(<BoxPlot data={[]} />);
    expect(container.querySelector('.rgu-box-plot')).toBeInTheDocument();
    rerender(<BoxPlot data={[{ label: 'X', min: 5, q1: 5, median: 5, q3: 5, max: 5 }]} />);
    expect((container.querySelector('.rgu-box-plot__median') as HTMLElement).style.left).toBe('0%');
  });
});
