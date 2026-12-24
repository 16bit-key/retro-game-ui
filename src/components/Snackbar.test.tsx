import { fireEvent, render, screen } from '@testing-library/react';
import { Snackbar } from './Snackbar';

describe('Snackbar', () => {
  it('閉じている間は描画しない', () => {
    render(<Snackbar open={false}>x</Snackbar>);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('role=status で本文を描画し、位置は既定で bottom', () => {
    render(<Snackbar open>てにいれた</Snackbar>);
    const el = screen.getByRole('status');
    expect(el).toHaveTextContent('てにいれた');
    expect(el).toHaveAttribute('data-position', 'bottom');
  });

  it.each(['top', 'left', 'right', 'bottom'] as const)('position=%s を反映する', (position) => {
    render(<Snackbar open position={position}>x</Snackbar>);
    expect(screen.getByRole('status')).toHaveAttribute('data-position', position);
  });

  it('action と閉じるボタンは指定したときだけ出て、押すとコールバックが呼ばれる', () => {
    const onClick = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(<Snackbar open>x</Snackbar>);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    rerender(
      <Snackbar open action={{ label: 'もどす', onClick }} onClose={onClose}>
        x
      </Snackbar>,
    );
    fireEvent.click(screen.getByText('もどす'));
    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
