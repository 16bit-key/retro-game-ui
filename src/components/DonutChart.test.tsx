import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { DonutChart } from './DonutChart';
import { readCss } from '../test/readCss';

const data = [
  { label: 'たたかう', value: 50 },
  { label: 'まほう', value: 30 },
  { label: 'どうぐ', value: 20 },
];

const segments = (container: HTMLElement) => [...container.querySelectorAll<SVGCircleElement>('.rgu-donut__segment')];

describe('DonutChart', () => {
  it('グループとして描画し、項目ごとに弧を 1 つ描く', () => {
    const { container } = render(<DonutChart aria-label="こうどう" data={data} />);
    expect(container.firstElementChild).toHaveClass('rgu-donut');
    expect(screen.getByRole('group', { name: 'こうどう' })).toBeInTheDocument();
    expect(segments(container)).toHaveLength(3);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('弧の長さは全体に対する割合になり、始点は前の弧の終わり', () => {
    const { container } = render(<DonutChart data={data} />);
    const [a, b] = segments(container);
    const dash = (el: SVGCircleElement) => parseFloat(el.getAttribute('stroke-dasharray')!.split(' ')[0]!);
    expect(dash(a!)).toBeCloseTo(49.2, 5);
    expect(dash(b!)).toBeCloseTo(29.2, 5);
    expect(a).toHaveAttribute('stroke-dashoffset', '0');
    expect(parseFloat(b!.getAttribute('stroke-dashoffset')!)).toBeCloseTo(-50, 5);
  });

  it('凡例に項目名・値・割合を出し、legend={false} で隠せる', () => {
    const { rerender } = render(<DonutChart data={data} />);
    expect(screen.getByRole('button', { name: /まほう/ })).toHaveTextContent('30（30%）');
    rerender(<DonutChart data={data} legend={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('中央に children を置ける', () => {
    render(<DonutChart data={data}>ごうけい 100</DonutChart>);
    expect(screen.getByText('ごうけい 100')).toHaveClass('rgu-donut__center');
  });

  it('0・負・非数の値は弧を描かず、合計 0 なら輪の地だけ', () => {
    const { container } = render(
      <DonutChart
        data={[
          { label: 'a', value: 0 },
          { label: 'b', value: -5 },
          { label: 'c', value: Number.NaN },
        ]}
      />,
    );
    expect(segments(container)).toHaveLength(0);
    expect(container.querySelector('.rgu-donut__track')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /a/ })).toHaveTextContent('0（0%）');
  });

  it('1 項目だけのときは隙間なしの全周になる', () => {
    const { container } = render(<DonutChart data={[{ label: 'a', value: 7 }]} />);
    expect(segments(container)[0]).toHaveAttribute('stroke-dasharray', '100 0');
  });

  it('非制御: 凡例の操作で強調が変わり、再操作で解除。他の弧は dimmed', () => {
    const onActiveIndexChange = vi.fn();
    const { container } = render(<DonutChart data={data} onActiveIndexChange={onActiveIndexChange} />);
    const magic = screen.getByRole('button', { name: /まほう/ });
    expect(magic).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(magic);
    expect(magic).toHaveAttribute('aria-pressed', 'true');
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    expect(segments(container)[1]).toHaveClass('rgu-donut__segment--active');
    expect(segments(container)[0]).toHaveClass('rgu-donut__segment--dimmed');
    fireEvent.click(magic);
    expect(magic).toHaveAttribute('aria-pressed', 'false');
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(null);
    expect(container.querySelector('.rgu-donut__segment--dimmed')).toBeNull();
  });

  it('defaultActiveIndex で初期の強調を指定できる', () => {
    render(<DonutChart data={data} defaultActiveIndex={2} />);
    expect(screen.getByRole('button', { name: /どうぐ/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御: activeIndex の持ち主は利用側', () => {
    function Controlled() {
      const [i, setI] = useState<number | null>(0);
      return <DonutChart data={data} activeIndex={i} onActiveIndexChange={setI} />;
    }
    render(<Controlled />);
    expect(screen.getByRole('button', { name: /たたかう/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /どうぐ/ }));
    expect(screen.getByRole('button', { name: /どうぐ/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /たたかう/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御で onActiveIndexChange が値を持ち帰らないと強調は変わらない', () => {
    render(<DonutChart data={data} activeIndex={0} />);
    fireEvent.click(screen.getByRole('button', { name: /まほう/ }));
    expect(screen.getByRole('button', { name: /たたかう/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('disabled: 凡例が押せず、コールバックも呼ばれない', () => {
    const onActiveIndexChange = vi.fn();
    const { container } = render(<DonutChart data={data} disabled onActiveIndexChange={onActiveIndexChange} />);
    expect(container.firstElementChild).toHaveClass('rgu-donut--disabled');
    const button = screen.getByRole('button', { name: /まほう/ });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onActiveIndexChange).not.toHaveBeenCalled();
  });

  it('凡例は Tab で届くボタンで、Enter/Space の既定動作（クリック）で操作できる要素', () => {
    render(<DonutChart data={data} />);
    const button = screen.getByRole('button', { name: /たたかう/ });
    button.focus();
    expect(button).toHaveFocus();
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('className と HTML 属性を引き継ぐ', () => {
    const { container } = render(<DonutChart data={data} className="extra" id="x" />);
    expect(container.firstElementChild).toHaveClass('rgu-donut', 'extra');
    expect(container.firstElementChild).toHaveAttribute('id', 'x');
  });

  it('CSS: 区画色・地・縮小率・大きさはトークン参照で、6 色分ある', () => {
    const css = readCss('components/donut-chart.css');
    for (let n = 1; n <= 6; n += 1) {
      expect(css).toContain(`var(--rgu-donut-segment-${n})`);
    }
    expect(css).toContain('var(--rgu-donut-track)');
    expect(css).toContain('var(--rgu-donut-dim-opacity)');
    expect(css).toContain('var(--rgu-donut-size)');
  });
});
