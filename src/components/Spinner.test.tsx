import { render, screen } from '@testing-library/react';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('role="status" と既定の読み上げ名を持つ', () => {
    render(<Spinner />);
    expect(screen.getByRole('status', { name: '読み込み中' })).toHaveClass('rgu-spinner');
  });

  it('label で読み上げ名を変えられる', () => {
    render(<Spinner label="保存中" />);
    expect(screen.getByRole('status', { name: '保存中' })).toBeInTheDocument();
  });

  it('size は幅と高さに反映する（数値は px、文字列はそのまま）', () => {
    const { rerender } = render(<Spinner size={32} />);
    const el = () => screen.getByRole('status');
    expect(el().style.width).toBe('32px');
    expect(el().style.height).toBe('32px');
    rerender(<Spinner size="2rem" />);
    expect(el().style.width).toBe('2rem');
  });

  it('size 省略時は寸法を直接指定しない（テーマの既定）', () => {
    render(<Spinner />);
    expect(screen.getByRole('status').style.width).toBe('');
  });

  it('SVG は読み上げ対象外で、円弧とトラックを持つ', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.rgu-spinner__arc')).not.toBeNull();
    expect(container.querySelector('.rgu-spinner__track')).not.toBeNull();
  });
});
