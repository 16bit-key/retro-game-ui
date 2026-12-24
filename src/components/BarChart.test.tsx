import { render, screen } from '@testing-library/react';
import { BarChart } from './BarChart';
import { readCss } from '../test/readCss';

const bars = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>('.rgu-bar-chart__bar'));

describe('BarChart', () => {
  it('項目ごとに名前と値つきの listitem を出す', () => {
    render(
      <BarChart
        aria-label="こうげき"
        data={[
          { label: 'けん', value: 40 },
          { label: 'おの', value: 65 },
        ]}
      />,
    );
    expect(screen.getByRole('list', { name: 'こうげき' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((e) => e.getAttribute('aria-label'))).toEqual(['けん: 40', 'おの: 65']);
  });

  it('縦棒は値に比例した高さで、最大値が 100%', () => {
    const { container } = render(
      <BarChart
        data={[
          { label: 'a', value: 50 },
          { label: 'b', value: 100 },
        ]}
      />,
    );
    const [a, b] = bars(container);
    expect(a!.style.height).toBe('50%');
    expect(a!.style.bottom).toBe('0%');
    expect(b!.style.height).toBe('100%');
  });

  it('横棒は幅で表す', () => {
    const { container } = render(<BarChart orientation="horizontal" data={[{ label: 'a', value: 25 }, { label: 'b', value: 100 }]} />);
    expect(container.firstElementChild).toHaveClass('rgu-bar-chart--horizontal');
    expect(bars(container)[0]!.style.width).toBe('25%');
    expect(bars(container)[0]!.style.left).toBe('0%');
  });

  it('負の値は基準線の反対側へ伸び、負の様式が付く（双方向）', () => {
    const { container } = render(
      <BarChart
        data={[
          { label: 'a', value: 10 },
          { label: 'b', value: -10 },
        ]}
      />,
    );
    const [pos, neg] = bars(container);
    expect(pos!.style.bottom).toBe('50%');
    expect(pos!.style.height).toBe('50%');
    expect(neg!.style.bottom).toBe('0%');
    expect(neg!.style.height).toBe('50%');
    expect(neg).toHaveClass('rgu-bar-chart__bar--negative');
    expect(pos).not.toHaveClass('rgu-bar-chart__bar--negative');
  });

  it('範囲指定は浮いた棒になり、読み上げにも範囲が入る', () => {
    const { container } = render(<BarChart data={[{ label: 'Lv1', range: [20, 60] }, { label: 'Lv2', range: [0, 100] }]} />);
    const [r] = bars(container);
    expect(r!.style.bottom).toBe('20%');
    expect(r!.style.height).toBe('40%');
    expect(r).toHaveClass('rgu-bar-chart__bar--range');
    expect(screen.getByRole('listitem', { name: 'Lv1: 20〜60' })).toBeInTheDocument();
  });

  it('範囲の向きが逆でも整える', () => {
    const { container } = render(<BarChart data={[{ label: 'a', range: [60, 20] }, { label: 'b', value: 100 }]} />);
    expect(bars(container)[0]!.style.bottom).toBe('20%');
    expect(bars(container)[0]!.style.height).toBe('40%');
  });

  it('min / max で目盛りの範囲を固定できる', () => {
    const { container } = render(<BarChart max={200} data={[{ label: 'a', value: 50 }]} />);
    expect(bars(container)[0]!.style.height).toBe('25%');
  });

  it('showValues のときだけ値の文字を出す', () => {
    const { container, rerender } = render(<BarChart data={[{ label: 'a', value: 7 }]} />);
    expect(container.querySelector('.rgu-bar-chart__value')).toBeNull();
    rerender(<BarChart showValues data={[{ label: 'a', value: 7 }]} />);
    expect(container.querySelector('.rgu-bar-chart__value')).toHaveTextContent('7');
  });

  it('空・有限でない値でも壊れない', () => {
    const { container } = render(<BarChart data={[]} />);
    expect(container.firstElementChild).toBeInTheDocument();
    const r = render(<BarChart data={[{ label: 'a', value: Number.NaN }, { label: 'b' }, { label: 'c', value: 0 }]} />);
    expect(r.container.querySelectorAll('.rgu-bar-chart__item')).toHaveLength(3);
    expect(bars(r.container)).toHaveLength(1);
  });

  it('className と任意の属性を通す', () => {
    render(<BarChart data={[]} className="x" data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveClass('rgu-bar-chart', 'x');
  });

  it('CSS は棒の色を既存トークンから取る', () => {
    const css = readCss('components/bar-chart.css');
    expect(css).toContain('var(--rgu-color-accent)');
    expect(css).toContain('var(--rgu-color-danger)');
  });
});
