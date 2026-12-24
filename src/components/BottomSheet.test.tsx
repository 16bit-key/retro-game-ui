import { fireEvent, render, screen } from '@testing-library/react';
import { BottomSheet } from './BottomSheet';

describe('BottomSheet', () => {
  it('閉じている間は描画しない', () => {
    render(<BottomSheet open={false}>x</BottomSheet>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('下寄せの dialog として描画され、タイトルが名前になる', () => {
    const { container } = render(
      <BottomSheet open title="コマンド">
        x
      </BottomSheet>,
    );
    expect(container.querySelector('.rgu-overlay')).toHaveAttribute('data-placement', 'bottom');
    expect(screen.getByRole('dialog', { name: 'コマンド' })).toHaveClass('rgu-sheet');
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
  });

  it('Esc と覆いクリックで onClose が呼ばれる', () => {
    const onClose = vi.fn();
    render(<BottomSheet open onClose={onClose}>x</BottomSheet>);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.click(screen.getByTestId('rgu-sheet-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
