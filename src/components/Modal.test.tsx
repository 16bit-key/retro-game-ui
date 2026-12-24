import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal';

describe('Modal', () => {
  it('閉じている間は何も描画しない', () => {
    render(<Modal open={false}>中身</Modal>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('role=dialog・aria-modal・タイトルの関連付けを持つ', () => {
    render(
      <Modal open title="おしらせ">
        中身
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveClass('rgu-modal');
    expect(screen.getByRole('dialog', { name: 'おしらせ' })).toBe(dialog);
  });

  it('Esc で onClose が呼ばれる。closeOnEscape=false なら呼ばれない', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Modal open onClose={onClose}>x</Modal>);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(
      <Modal open onClose={onClose} closeOnEscape={false}>
        x
      </Modal>,
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('覆いクリックで onClose が呼ばれる。closeOnBackdrop=false なら呼ばれない', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Modal open onClose={onClose}>x</Modal>);
    fireEvent.click(screen.getByTestId('rgu-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(
      <Modal open onClose={onClose} closeOnBackdrop={false}>
        x
      </Modal>,
    );
    fireEvent.click(screen.getByTestId('rgu-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('開くと中へフォーカスし、閉じると開く前の位置へ戻す', () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>ひらく</button>
          <Modal open={open} onClose={() => setOpen(false)}>
            <button>中のボタン</button>
          </Modal>
        </>
      );
    }
    render(<Host />);
    const opener = screen.getByText('ひらく');
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByText('中のボタン')).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('Tab は内側で循環する', () => {
    render(
      <Modal open>
        <button>A</button>
        <button>B</button>
      </Modal>,
    );
    const b = screen.getByText('B');
    b.focus();
    fireEvent.keyDown(b, { key: 'Tab' });
    expect(screen.getByText('A')).toHaveFocus();
    fireEvent.keyDown(screen.getByText('A'), { key: 'Tab', shiftKey: true });
    expect(b).toHaveFocus();
  });
});
