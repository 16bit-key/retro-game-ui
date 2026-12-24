import { render, screen } from '@testing-library/react';
import { LoadingOverlay } from './LoadingOverlay';

describe('LoadingOverlay', () => {
  it('幕と Spinner を描画し、aria-busy を持つ', () => {
    const { container } = render(<LoadingOverlay data-testid="o" />);
    expect(screen.getByTestId('o')).toHaveClass('rgu-loading-overlay');
    expect(screen.getByTestId('o')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.rgu-loading-overlay__scrim')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status', { name: '読み込み中' })).toBeInTheDocument();
  });

  it('visible=false では何も描画しない', () => {
    const { container } = render(<LoadingOverlay visible={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('fixed で画面全体向けの修飾クラスを付ける', () => {
    const { rerender } = render(<LoadingOverlay data-testid="o" />);
    expect(screen.getByTestId('o')).not.toHaveClass('rgu-loading-overlay--fixed');
    rerender(<LoadingOverlay data-testid="o" fixed />);
    expect(screen.getByTestId('o')).toHaveClass('rgu-loading-overlay--fixed');
  });

  it('size・label を Spinner に渡し、children を補足として出す', () => {
    render(
      <LoadingOverlay size={48} label="保存中">
        しばらくお待ちください
      </LoadingOverlay>,
    );
    const spinner = screen.getByRole('status', { name: '保存中' });
    expect(spinner.style.width).toBe('48px');
    expect(screen.getByText('しばらくお待ちください')).toHaveClass('rgu-loading-overlay__text');
  });
});
