import { render, screen } from '@testing-library/react';
import { Sparkline } from './Sparkline';

const line = (container: HTMLElement) => container.querySelector('.rgu-sparkline__line');

describe('Sparkline', () => {
  it('値の数だけ頂点をもつ折れ線を描く', () => {
    const { container } = render(<Sparkline values={[1, 3, 2, 5]} />);
    const points = line(container)!.getAttribute('points')!.split(' ');
    expect(points).toHaveLength(4);
    expect(points[0]).toBe('0,30');
    expect(points[3]).toBe('100,0');
  });

  it('値が大きいほど上（y が小さい）になる', () => {
    const { container } = render(<Sparkline values={[0, 10]} />);
    const [first, last] = line(container)!.getAttribute('points')!.split(' ');
    expect(Number(first!.split(',')[1])).toBeGreaterThan(Number(last!.split(',')[1]));
  });

  it('全て同じ値のときは中央の水平線にする', () => {
    const { container } = render(<Sparkline values={[4, 4, 4]} />);
    expect(line(container)!.getAttribute('points')).toBe('0,15 50,15 100,15');
  });

  it('area 指定時だけ面を描く', () => {
    const { container, rerender } = render(<Sparkline values={[1, 2, 3]} />);
    expect(container.querySelector('.rgu-sparkline__area')).toBeNull();
    rerender(<Sparkline values={[1, 2, 3]} area />);
    expect(container.querySelector('.rgu-sparkline__area')).not.toBeNull();
  });

  it('1 件だけなら点を描く', () => {
    const { container } = render(<Sparkline values={[7]} area />);
    expect(line(container)).toBeNull();
    expect(container.querySelector('.rgu-sparkline__dot')).not.toBeNull();
    expect(container.querySelector('.rgu-sparkline__area')).toBeNull();
  });

  it('空・有限でない値だけでも壊れない', () => {
    const { container, rerender } = render(<Sparkline values={[]} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(line(container)).toBeNull();
    rerender(<Sparkline values={[Number.NaN, Number.POSITIVE_INFINITY]} />);
    expect(line(container)).toBeNull();
  });

  it('有限でない値は無視して残りを描く', () => {
    const { container } = render(<Sparkline values={[1, Number.NaN, 3]} />);
    expect(line(container)!.getAttribute('points')!.split(' ')).toHaveLength(2);
  });

  it('ラベルがあれば img として公開し、無ければ隠す', () => {
    const { container, rerender } = render(<Sparkline values={[1, 2]} aria-label="推移" />);
    expect(screen.getByRole('img', { name: '推移' })).toBeInTheDocument();
    rerender(<Sparkline values={[1, 2]} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('軸・目盛りを描かない', () => {
    const { container } = render(<Sparkline values={[1, 2, 3]} area />);
    expect(container.querySelector('text, line, g')).toBeNull();
  });
});
