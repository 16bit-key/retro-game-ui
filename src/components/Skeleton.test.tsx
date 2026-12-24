import { render } from '@testing-library/react';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('既定は rect で aria-hidden、アニメーション付き', () => {
    const { container } = render(<Skeleton />);
    const el = container.firstElementChild!;
    expect(el).toHaveClass('rgu-skeleton', 'rgu-skeleton--rect', 'rgu-skeleton--animated');
    expect(el).toHaveAttribute('aria-hidden', 'true');
  });

  it('variant=circle の修飾クラスを付ける', () => {
    const { container } = render(<Skeleton variant="circle" />);
    expect(container.firstElementChild).toHaveClass('rgu-skeleton--circle');
  });

  it('width・height を style に反映する（数値は px）', () => {
    const { container } = render(<Skeleton width={120} height="2rem" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.width).toBe('120px');
    expect(el.style.height).toBe('2rem');
  });

  it('animated=false でアニメーションのクラスを外す', () => {
    const { container } = render(<Skeleton animated={false} />);
    expect(container.firstElementChild).not.toHaveClass('rgu-skeleton--animated');
  });

  it('variant=text は lines 本の行を出し、複数行では最終行だけ短くする', () => {
    const { container } = render(<Skeleton variant="text" lines={3} />);
    const lines = container.querySelectorAll('.rgu-skeleton__line');
    expect(lines).toHaveLength(3);
    expect(container.querySelectorAll('.rgu-skeleton__line--last')).toHaveLength(1);
    expect(lines[2]).toHaveClass('rgu-skeleton__line--last');
  });

  it('variant=text の1行だけのときは短くしない。lines は 1 未満・非数を 1 に丸める', () => {
    const { container, rerender } = render(<Skeleton variant="text" />);
    expect(container.querySelectorAll('.rgu-skeleton__line')).toHaveLength(1);
    expect(container.querySelector('.rgu-skeleton__line--last')).toBeNull();
    rerender(<Skeleton variant="text" lines={0} />);
    expect(container.querySelectorAll('.rgu-skeleton__line')).toHaveLength(1);
    rerender(<Skeleton variant="text" lines={Number.NaN} />);
    expect(container.querySelectorAll('.rgu-skeleton__line')).toHaveLength(1);
  });
});
