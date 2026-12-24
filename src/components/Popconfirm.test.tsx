import { fireEvent, render, screen } from '@testing-library/react';
import { Popconfirm } from './Popconfirm';

const setup = (props: Partial<React.ComponentProps<typeof Popconfirm>> = {}) =>
  render(
    <Popconfirm title="すてますか？" {...props}>
      <button>すてる</button>
    </Popconfirm>,
  );

describe('Popconfirm', () => {
  it('初期は閉じており、対象に aria-haspopup と aria-expanded が付く', () => {
    setup();
    expect(screen.queryByRole('dialog')).toBeNull();
    const target = screen.getByText('すてる');
    expect(target).toHaveAttribute('aria-haspopup', 'dialog');
    expect(target).toHaveAttribute('aria-expanded', 'false');
  });

  it('クリックで開き、確認文と既定のラベルが出て、最初のボタンへフォーカスする', () => {
    setup();
    fireEvent.click(screen.getByText('すてる'));
    expect(screen.getByRole('dialog', { name: 'すてますか？' })).toBeInTheDocument();
    expect(screen.getByText('よい')).toHaveFocus();
    expect(screen.getByText('すてる')).toHaveAttribute('aria-expanded', 'true');
  });

  it('確定時のみ onConfirm が呼ばれて閉じる', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    setup({ onConfirm, onCancel });
    fireEvent.click(screen.getByText('すてる'));
    fireEvent.click(screen.getByText('よい'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('やめる・Esc・外側クリックでは onConfirm が呼ばれず onCancel が呼ばれる', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    setup({ onConfirm, onCancel });
    fireEvent.click(screen.getByText('すてる'));
    fireEvent.click(screen.getByText('やめる'));
    fireEvent.click(screen.getByText('すてる'));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.getByText('すてる')).toHaveFocus();
    fireEvent.click(screen.getByText('すてる'));
    fireEvent.mouseDown(document.body);
    expect(onCancel).toHaveBeenCalledTimes(3);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('ラベルを差し替えられる', () => {
    setup({ defaultOpen: true, confirmLabel: 'すてる！', cancelLabel: 'まって' });
    expect(screen.getByText('すてる！')).toBeInTheDocument();
    expect(screen.getByText('まって')).toBeInTheDocument();
  });

  it('制御モードでは open に従い、onOpenChange で通知する', () => {
    const onOpenChange = vi.fn();
    const { rerender } = setup({ open: false, onOpenChange });
    fireEvent.click(screen.getByText('すてる'));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(
      <Popconfirm title="すてますか？" open onOpenChange={onOpenChange}>
        <button>すてる</button>
      </Popconfirm>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
