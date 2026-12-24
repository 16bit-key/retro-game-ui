import { render, screen } from '@testing-library/react';
import { BulletChart } from './BulletChart';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const bulletCss = readCss('components/bullet-chart.css');

const barOf = (el: HTMLElement) => el.querySelector('.rgu-bullet__bar') as HTMLElement;
const targetOf = (el: HTMLElement) => el.querySelector('.rgu-bullet__target') as HTMLElement | null;
const rangesOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.rgu-bullet__range')];

describe('BulletChart', () => {
  it('meter として描画し、実績を幅（%）で与える', () => {
    render(<BulletChart value={30} />);
    const el = screen.getByRole('meter');
    expect(el).toHaveClass('rgu-bullet');
    expect(el).toHaveAttribute('aria-valuemin', '0');
    expect(el).toHaveAttribute('aria-valuemax', '100');
    expect(el).toHaveAttribute('aria-valuenow', '30');
    expect(barOf(el).style.width).toBe('30%');
  });

  it('max を指定すると割合が変わる', () => {
    render(<BulletChart value={25} max={50} />);
    const el = screen.getByRole('meter');
    expect(el).toHaveAttribute('aria-valuemax', '50');
    expect(barOf(el).style.width).toBe('50%');
  });

  it('範囲外・非有限の値は 0〜max に丸める', () => {
    const { rerender } = render(<BulletChart value={150} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');
    expect(barOf(screen.getByRole('meter')).style.width).toBe('100%');
    rerender(<BulletChart value={-5} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
    rerender(<BulletChart value={Number.NaN} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
  });

  it('max が 0 以下のときは割合 0 として扱い、目標線・帯域も描かない', () => {
    render(<BulletChart value={10} max={0} target={5} ranges={[1, 2]} />);
    const el = screen.getByRole('meter');
    expect(el).toHaveAttribute('aria-valuenow', '0');
    expect(el).toHaveAttribute('aria-valuemax', '0');
    expect(barOf(el).style.width).toBe('0%');
    expect(targetOf(el)).toBeNull();
    expect(rangesOf(el)).toHaveLength(0);
  });

  it('target 指定時だけ目標線を位置（%）つきで描く', () => {
    const { rerender } = render(<BulletChart value={30} />);
    expect(targetOf(screen.getByRole('meter'))).toBeNull();
    rerender(<BulletChart value={30} max={200} target={150} />);
    expect(targetOf(screen.getByRole('meter'))!.style.left).toBe('75%');
    rerender(<BulletChart value={30} target={999} />);
    expect(targetOf(screen.getByRole('meter'))!.style.left).toBe('100%');
  });

  it('ranges は上限値の差分を幅にした帯域として描く（段ごとのクラス付き）', () => {
    render(<BulletChart value={50} ranges={[40, 70, 100]} />);
    const rs = rangesOf(screen.getByRole('meter'));
    expect(rs.map((r) => r.style.width)).toEqual(['40%', '30%', '30%']);
    expect(rs[0]).toHaveClass('rgu-bullet__range--1');
    expect(rs[1]).toHaveClass('rgu-bullet__range--2');
    expect(rs[2]).toHaveClass('rgu-bullet__range--3');
  });

  it('ranges は3段までで、降順・重複の上限は幅 0 の段を作らない', () => {
    render(<BulletChart value={50} ranges={[40, 30, 60, 90]} />);
    const rs = rangesOf(screen.getByRole('meter'));
    expect(rs.map((r) => r.style.width)).toEqual(['40%', '20%']);
    expect(rs[1]).toHaveClass('rgu-bullet__range--3');
  });

  it('ranges 省略時は帯域を描かない', () => {
    render(<BulletChart value={50} />);
    expect(rangesOf(screen.getByRole('meter'))).toHaveLength(0);
  });

  it('label 指定時だけラベルを表示し、アクセシブルネームに結ぶ', () => {
    const { rerender } = render(<BulletChart value={10} />);
    expect(document.querySelector('.rgu-bullet__label')).toBeNull();
    expect(screen.getByRole('meter')).not.toHaveAttribute('aria-labelledby');
    rerender(<BulletChart value={10} label="売上" />);
    expect(screen.getByText('売上')).toHaveClass('rgu-bullet__label');
    expect(screen.getByRole('meter')).toHaveAccessibleName('売上');
  });

  it('aria 属性・className を受け渡せる', () => {
    render(<BulletChart value={10} aria-valuetext="10 / 100（目標 80）" className="x" />);
    const el = screen.getByRole('meter');
    expect(el).toHaveAttribute('aria-valuetext', '10 / 100（目標 80）');
    expect(el).toHaveClass('rgu-bullet', 'x');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + bulletCss);
    render(
      <ThemeProvider>
        <BulletChart value={10} />
      </ThemeProvider>,
    );
    const el = screen.getByRole('meter');
    expect(resolveToken(el, '--rgu-bullet-range-1')).toBe('#23234a');
    expect(resolveToken(el, '--rgu-bullet-range-3')).toBe('#404078');
    expect(resolveToken(el, '--rgu-bullet-bar')).toBe('#d9a441');
    expect(resolveToken(el, '--rgu-bullet-target')).toBe('#f6f3e9');
  });
});
