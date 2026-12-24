import { render, screen } from '@testing-library/react';
import { LiquidGauge } from './LiquidGauge';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const liquidCss = readCss('components/liquid-gauge.css');

const fillOf = (bar: HTMLElement) => bar.querySelector('.rgu-liquid__fill') as HTMLElement;

describe('LiquidGauge', () => {
  it('progressbar として描画し、割合を高さ（%）で与える', () => {
    render(<LiquidGauge value={30} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveClass('rgu-liquid');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '30');
    expect(fillOf(bar).style.height).toBe('30%');
  });

  it('max を指定すると割合が変わる', () => {
    render(<LiquidGauge value={25} max={50} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemax', '50');
    expect(fillOf(bar).style.height).toBe('50%');
  });

  it('範囲外の値は 0〜max に丸める', () => {
    const { rerender } = render(<LiquidGauge value={150} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(fillOf(screen.getByRole('progressbar')).style.height).toBe('100%');
    rerender(<LiquidGauge value={-5} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(fillOf(screen.getByRole('progressbar')).style.height).toBe('0%');
  });

  it('max が 0 以下・値が非数のときは割合 0 として扱う', () => {
    const { rerender } = render(<LiquidGauge value={10} max={0} />);
    let bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '0');
    expect(fillOf(bar).style.height).toBe('0%');
    rerender(<LiquidGauge value={Number.NaN} />);
    bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
  });

  it('tone ごとにクラスが付く（既定は normal）', () => {
    const { rerender } = render(<LiquidGauge value={10} />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-liquid--normal');
    rerender(<LiquidGauge value={10} tone="warning" />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-liquid--warning');
    rerender(<LiquidGauge value={10} tone="danger" />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-liquid--danger');
  });

  it('割合（%）の数値表示は既定で出て、showValue=false で消える', () => {
    const { rerender } = render(<LiquidGauge value={42.4} />);
    expect(screen.getByText('42%')).toHaveClass('rgu-liquid__value');
    rerender(<LiquidGauge value={42.4} showValue={false} />);
    expect(document.querySelector('.rgu-liquid__value')).toBeNull();
  });

  it('label 指定時だけラベルを表示し、アクセシブルネームに結ぶ', () => {
    const { rerender } = render(<LiquidGauge value={10} />);
    expect(document.querySelector('.rgu-liquid__label')).toBeNull();
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-labelledby');
    rerender(<LiquidGauge value={10} label="水" />);
    const bar = screen.getByRole('progressbar');
    expect(screen.getByText('水')).toHaveClass('rgu-liquid__label');
    expect(bar).toHaveAccessibleName('水');
    expect(bar.getAttribute('aria-labelledby')).toBe(screen.getByText('水').id);
  });

  it('className と任意の属性を受け渡す', () => {
    render(<LiquidGauge value={10} className="extra" data-testid="lg" />);
    expect(screen.getByTestId('lg')).toHaveClass('rgu-liquid', 'extra');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + liquidCss);
    render(
      <ThemeProvider>
        <LiquidGauge value={10} />
      </ThemeProvider>,
    );
    const bar = screen.getByRole('progressbar');
    expect(resolveToken(bar, '--rgu-gauge-fill')).toBe('#43b04c');
    expect(resolveToken(bar, '--rgu-liquid-size')).toBe('96px');
    expect(resolveToken(bar, '--rgu-liquid-wave-duration')).toBe('2s');
  });
});
