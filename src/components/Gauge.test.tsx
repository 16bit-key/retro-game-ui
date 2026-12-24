import { render, screen } from '@testing-library/react';
import { Gauge } from './Gauge';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const gaugeCss = readCss('components/gauge.css');

const fillOf = (bar: HTMLElement) => bar.querySelector('.rgu-gauge__fill') as HTMLElement;

describe('Gauge', () => {
  it('progressbar として描画し、割合を幅（%）で与える', () => {
    render(<Gauge value={30} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveClass('rgu-gauge');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '30');
    expect(fillOf(bar).style.width).toBe('30%');
  });

  it('max を指定すると割合が変わる', () => {
    render(<Gauge value={25} max={50} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemax', '50');
    expect(fillOf(bar).style.width).toBe('50%');
  });

  it('範囲外の値は 0〜max に丸める', () => {
    const { rerender } = render(<Gauge value={150} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(fillOf(screen.getByRole('progressbar')).style.width).toBe('100%');
    rerender(<Gauge value={-5} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(fillOf(screen.getByRole('progressbar')).style.width).toBe('0%');
  });

  it('max が 0 以下のときは割合 0 として扱う', () => {
    render(<Gauge value={10} max={0} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '0');
    expect(fillOf(bar).style.width).toBe('0%');
  });

  it('tone ごとにクラスが付く（既定は normal）', () => {
    const { rerender } = render(<Gauge value={10} />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-gauge--normal');
    rerender(<Gauge value={10} tone="warning" />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-gauge--warning');
    rerender(<Gauge value={10} tone="danger" />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-gauge--danger');
  });

  it('label 指定時だけラベルを表示する', () => {
    const { rerender } = render(<Gauge value={10} />);
    expect(document.querySelector('.rgu-gauge__label')).toBeNull();
    rerender(<Gauge value={10} label="HP" />);
    expect(screen.getByText('HP')).toHaveClass('rgu-gauge__label');
  });

  it('label があれば aria-labelledby でアクセシブルネームが付き、無ければ付かない', () => {
    const { rerender } = render(<Gauge value={10} />);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-labelledby');
    rerender(<Gauge value={10} label="HP" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAccessibleName('HP');
    expect(bar.getAttribute('aria-labelledby')).toBe(screen.getByText('HP').id);
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + gaugeCss);
    render(
      <ThemeProvider>
        <Gauge value={10} />
      </ThemeProvider>,
    );
    const bar = screen.getByRole('progressbar');
    expect(resolveToken(bar, '--rgu-gauge-fill')).toBe('#43b04c');
    expect(resolveToken(bar, '--rgu-gauge-fill-warning')).toBe('#e8c33a');
    expect(resolveToken(bar, '--rgu-gauge-fill-danger')).toBe('#e2483a');
    expect(resolveToken(bar, '--rgu-gauge-track')).toBe('#10101e');
  });
});
