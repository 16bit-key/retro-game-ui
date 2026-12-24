import { fireEvent, render, screen } from '@testing-library/react';
import { ConfirmEdit } from './ConfirmEdit';

describe('ConfirmEdit', () => {
  it('値を表示するボタンを描画し、編集中のポップは出さない', () => {
    const { container } = render(<ConfirmEdit label="なまえ" value="ゆうしゃ" onConfirm={() => {}} />);
    expect(container.firstElementChild).toHaveClass('rgu-confirm-edit');
    const trigger = screen.getByRole('button', { name: 'ゆうしゃ' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('開くと現在値入りの入力欄にフォーカスが移り、aria-expanded が true になる', () => {
    render(<ConfirmEdit label="なまえ" value="ゆうしゃ" onConfirm={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'ゆうしゃ' }));
    expect(screen.getByRole('dialog', { name: 'なまえ' })).toBeInTheDocument();
    const field = screen.getByRole('textbox', { name: 'なまえ' });
    expect(field).toHaveValue('ゆうしゃ');
    expect(field).toHaveFocus();
    expect(screen.getByRole('button', { name: 'ゆうしゃ' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('決定ボタンで onConfirm が新しい値で呼ばれ、閉じてトリガーへフォーカスが戻る', () => {
    const onConfirm = vi.fn();
    render(<ConfirmEdit label="なまえ" value="ゆうしゃ" onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole('button', { name: 'ゆうしゃ' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'なまえ' }), { target: { value: 'えいゆう' } });
    fireEvent.click(screen.getByRole('button', { name: '決定' }));
    expect(onConfirm).toHaveBeenCalledWith('えいゆう');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'ゆうしゃ' })).toHaveFocus();
  });

  it('Enter で確定する', () => {
    const onConfirm = vi.fn();
    render(<ConfirmEdit label="なまえ" value="a" onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'b' } });
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
    expect(onConfirm).toHaveBeenCalledWith('b');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Esc とやめるで中止し、onConfirm は呼ばれず、下書きは捨てられる', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmEdit label="なまえ" value="a" onConfirm={onConfirm} onCancel={onCancel} />);
    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'zzz' } });
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    expect(screen.getByRole('textbox')).toHaveValue('a');
    fireEvent.click(screen.getByRole('button', { name: 'やめる' }));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('children があれば表示側に使い、disabled では開けない', () => {
    const { rerender } = render(
      <ConfirmEdit label="なまえ" value="a" onConfirm={() => {}}>
        <b>表示</b>
      </ConfirmEdit>,
    );
    expect(screen.getByRole('button', { name: '表示' })).toBeInTheDocument();
    rerender(
      <ConfirmEdit label="なまえ" value="a" onConfirm={() => {}} disabled>
        <b>表示</b>
      </ConfirmEdit>,
    );
    expect(screen.getByRole('button', { name: '表示' })).toBeDisabled();
  });
});
