import { fireEvent, render, screen } from '@testing-library/react';
import { PopupMenu } from './PopupMenu';

const items = [
  { value: 'use', label: 'つかう' },
  { value: 'equip', label: 'そうび', disabled: true },
  { separator: true as const },
  { value: 'drop', label: 'すてる' },
];

const trigger = () => screen.getByRole('button', { name: 'どうぐ' });

describe('PopupMenu', () => {
  it('閉じた状態ではメニューを出さず、トリガーに aria を持つ', () => {
    const { container } = render(<PopupMenu trigger="どうぐ" items={items} />);
    expect(container.firstElementChild).toHaveClass('rgu-popup-menu');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('クリックで開き、最初の有効項目へフォーカスが移る', () => {
    render(<PopupMenu trigger="どうぐ" items={items} menuLabel="どうぐ一覧" />);
    fireEvent.click(trigger());
    expect(screen.getByRole('menu', { name: 'どうぐ一覧' })).toBeInTheDocument();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'つかう' })).toHaveFocus();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('矢印キーで有効項目を巡り（無効は飛ばす）、Home/End で端へ動く', () => {
    render(<PopupMenu trigger="どうぐ" items={items} defaultOpen />);
    const menu = screen.getByRole('menu');
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name: 'すてる' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name: 'つかう' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(screen.getByRole('menuitem', { name: 'すてる' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(screen.getByRole('menuitem', { name: 'つかう' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'End' });
    expect(screen.getByRole('menuitem', { name: 'すてる' })).toHaveFocus();
  });

  it('トリガーで ArrowDown を押すと開く', () => {
    render(<PopupMenu trigger="どうぐ" items={items} />);
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('Enter／クリックで選び、onSelect を呼んで閉じる', () => {
    const onSelect = vi.fn();
    render(<PopupMenu trigger="どうぐ" items={items} defaultOpen onSelect={onSelect} />);
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'つかう' }), { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith('use');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger()).toHaveFocus();
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('menuitem', { name: 'すてる' }));
    expect(onSelect).toHaveBeenLastCalledWith('drop');
  });

  it('無効項目は選べない（aria-disabled、onSelect を呼ばない）', () => {
    const onSelect = vi.fn();
    render(<PopupMenu trigger="どうぐ" items={items} defaultOpen onSelect={onSelect} />);
    const disabled = screen.getByRole('menuitem', { name: 'そうび' });
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(disabled);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('Esc で閉じてトリガーへフォーカスが戻る', () => {
    render(<PopupMenu trigger="どうぐ" items={items} defaultOpen />);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it('クリック外で閉じ、内側のクリックでは閉じない', () => {
    render(
      <div>
        <PopupMenu trigger="どうぐ" items={items} defaultOpen />
        <p>そと</p>
      </div>,
    );
    fireEvent.mouseDown(screen.getByRole('menu'));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByText('そと'));
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('制御: open の持ち主は利用側で、変化要求を onOpenChange で受ける', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<PopupMenu trigger="どうぐ" items={items} open={false} onOpenChange={onOpenChange} />);
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('menu')).toBeNull();
    rerender(<PopupMenu trigger="どうぐ" items={items} open onOpenChange={onOpenChange} />);
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('disabled ではトリガーが押せず開かない', () => {
    render(<PopupMenu trigger="どうぐ" items={items} disabled defaultOpen />);
    expect(trigger()).toBeDisabled();
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
