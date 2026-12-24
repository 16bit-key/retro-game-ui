import { fireEvent, render, screen } from '@testing-library/react';
import { FileInput } from './FileInput';

const file = (name: string) => new File(['x'], name, { type: 'text/plain' });
const native = (container: HTMLElement) => container.querySelector('input[type="file"]') as HTMLInputElement;

function pick(input: HTMLInputElement, files: File[]) {
  fireEvent.change(input, { target: { files } });
}

describe('FileInput', () => {
  it('ラベル・選択ボタン・未選択の文言を描画する', () => {
    const { container } = render(<FileInput label="しりょう" />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-fileinput');
    expect(screen.getByText('しりょう')).toHaveClass('rgu-input__label');
    expect(screen.getByRole('button', { name: /しりょう/ })).toBeInTheDocument();
    expect(screen.getByText('選ばれていません')).toBeInTheDocument();
    expect(native(container)).toHaveAttribute('type', 'file');
  });

  it('ボタンで input の選択を開く', () => {
    const { container } = render(<FileInput label="しりょう" />);
    const click = vi.spyOn(native(container), 'click');
    fireEvent.click(screen.getByRole('button', { name: /しりょう/ }));
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('選んだファイル名を一覧し、onFilesChange に渡す', () => {
    const onFilesChange = vi.fn();
    const { container } = render(<FileInput multiple onFilesChange={onFilesChange} />);
    expect(native(container)).toHaveAttribute('multiple');
    pick(native(container), [file('a.txt'), file('b.txt')]);
    expect(screen.getByText('a.txt')).toHaveClass('rgu-fileinput__file');
    expect(screen.getByText('b.txt')).toBeInTheDocument();
    expect(onFilesChange).toHaveBeenCalledWith([expect.objectContaining({ name: 'a.txt' }), expect.objectContaining({ name: 'b.txt' })]);
  });

  it('クリアで一覧が空に戻り、空配列で通知する', () => {
    const onFilesChange = vi.fn();
    const { container } = render(<FileInput onFilesChange={onFilesChange} />);
    expect(screen.queryByRole('button', { name: 'クリア' })).toBeNull();
    pick(native(container), [file('a.txt')]);
    fireEvent.click(screen.getByRole('button', { name: 'クリア' }));
    expect(screen.queryByText('a.txt')).toBeNull();
    expect(screen.getByText('選ばれていません')).toBeInTheDocument();
    expect(onFilesChange).toHaveBeenLastCalledWith([]);
    expect(screen.queryByRole('button', { name: 'クリア' })).toBeNull();
  });

  it('accept を input へ渡し、利用側の onChange も呼ぶ', () => {
    const onChange = vi.fn();
    const { container } = render(<FileInput accept="image/*" onChange={onChange} />);
    expect(native(container)).toHaveAttribute('accept', 'image/*');
    pick(native(container), [file('a.png')]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('error で誤り表示になり、ボタンへ結ぶ', () => {
    render(<FileInput label="しりょう" error="大きすぎます" />);
    const button = screen.getByRole('button', { name: /しりょう/ });
    expect(button).toHaveAttribute('aria-invalid', 'true');
    expect(button).toHaveAccessibleDescription(expect.stringContaining('大きすぎます'));
    expect(screen.getByText('大きすぎます')).toHaveClass('rgu-input__error');
  });

  it('文言を差し替えられる', () => {
    render(<FileInput label="x" placeholder="なし" buttonLabels={{ choose: 'えらぶ', clear: 'けす' }} />);
    expect(screen.getByText('なし')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /えらぶ/ })).toBeInTheDocument();
  });

  it('disabled ならボタンも無効', () => {
    render(<FileInput label="x" disabled />);
    expect(screen.getByRole('button', { name: /x/ })).toBeDisabled();
  });
});
