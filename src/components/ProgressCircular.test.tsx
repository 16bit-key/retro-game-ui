import { render, screen } from '@testing-library/react';
import { ProgressCircular } from './ProgressCircular';

describe('ProgressCircular', () => {
  it('role="progressbar" と aria の値を持つ', () => {
    render(<ProgressCircular value={30} />);
    const el = screen.getByRole('progressbar');
    expect(el).toHaveAttribute('aria-valuemin', '0');
    expect(el).toHaveAttribute('aria-valuemax', '100');
    expect(el).toHaveAttribute('aria-valuenow', '30');
  });

  it('max に対する割合で円弧を描き、範囲外は丸める', () => {
    const { container, rerender } = render(<ProgressCircular value={25} max={50} />);
    const fill = () => container.querySelector('.rgu-progress-circular__fill')!;
    expect(fill()).toHaveAttribute('stroke-dasharray', '50 100');
    rerender(<ProgressCircular value={500} />);
    expect(fill()).toHaveAttribute('stroke-dasharray', '100 100');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    rerender(<ProgressCircular value={-5} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('value を省略すると不定モード（aria-valuenow 無し）', () => {
    render(<ProgressCircular />);
    const el = screen.getByRole('progressbar');
    expect(el).toHaveClass('rgu-progress-circular--indeterminate');
    expect(el).not.toHaveAttribute('aria-valuenow');
  });

  it('showValue で割合を中央に出す。children があればそちらを優先する', () => {
    const { rerender } = render(<ProgressCircular value={42} showValue />);
    expect(screen.getByText('42%')).toHaveClass('rgu-progress-circular__value');
    rerender(
      <ProgressCircular value={42} showValue>
        中
      </ProgressCircular>,
    );
    expect(screen.getByText('中')).toBeInTheDocument();
    expect(screen.queryByText('42%')).toBeNull();
  });

  it('既定では中央に何も出さない', () => {
    const { container } = render(<ProgressCircular value={42} />);
    expect(container.querySelector('.rgu-progress-circular__value')).toBeNull();
  });

  it('tone と half の修飾クラスを付ける', () => {
    render(<ProgressCircular value={10} tone="danger" half />);
    expect(screen.getByRole('progressbar')).toHaveClass(
      'rgu-progress-circular--danger',
      'rgu-progress-circular--half',
    );
  });

  it('size は style の幅に反映する（数値は px）', () => {
    render(<ProgressCircular value={10} size={80} />);
    expect(screen.getByRole('progressbar').style.width).toBe('80px');
  });

  it('SVG は読み上げ対象外', () => {
    const { container } = render(<ProgressCircular value={10} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
