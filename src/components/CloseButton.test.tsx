import { fireEvent, render, screen } from '@testing-library/react';
import { CloseButton } from './CloseButton';

describe('CloseButton', () => {
  it('× 記号と既定の読み上げ名「閉じる」を持つ', () => {
    render(<CloseButton />);
    const btn = screen.getByRole('button', { name: '閉じる' });
    expect(btn).toHaveClass('rgu-button', 'rgu-icon-button', 'rgu-close-button');
    expect(screen.getByText('×')).toHaveAttribute('aria-hidden', 'true');
  });

  it('aria-label を上書きでき、クリックを受ける', () => {
    const onClick = vi.fn();
    render(<CloseButton aria-label="ダイアログを閉じる" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'ダイアログを閉じる' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
