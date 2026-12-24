import { fireEvent, render, screen } from '@testing-library/react';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('記号を aria-hidden で描画し、読み上げ名は aria-label で与える', () => {
    render(<IconButton icon="＋" aria-label="追加" />);
    const btn = screen.getByRole('button', { name: '追加' });
    expect(btn).toHaveAttribute('type', 'button');
    expect(screen.getByText('＋')).toHaveAttribute('aria-hidden', 'true');
  });

  it('Button の様式（rgu-button）を共有する', () => {
    render(<IconButton icon="＋" aria-label="追加" className="extra" />);
    expect(screen.getByRole('button')).toHaveClass('rgu-button', 'rgu-icon-button', 'extra');
  });

  it('クリックと disabled が通常のボタンどおり働く', () => {
    const onClick = vi.fn();
    const { rerender } = render(<IconButton icon="＋" aria-label="追加" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<IconButton icon="＋" aria-label="追加" onClick={onClick} disabled />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
