import { fireEvent, render, screen } from '@testing-library/react';
import { PasswordInput } from './PasswordInput';

describe('PasswordInput', () => {
  it('Input と同じ div.rgu-input の中に label・入力欄・切り替えボタンを描画する', () => {
    const { container } = render(<PasswordInput label="あいことば" />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-password-input');
    const field = screen.getByLabelText('あいことば');
    expect(field).toHaveClass('rgu-input__field', 'rgu-password-input__field');
    expect(screen.getByText('あいことば')).toHaveClass('rgu-input__label');
    expect(screen.getByRole('button', { name: '表示' })).toHaveClass('rgu-password-input__toggle');
  });

  it('既定は隠す。ボタンで表示と非表示が切り替わり、ボタンは入力欄を aria-controls で指す', () => {
    render(<PasswordInput label="あ" defaultValue="secret" />);
    const field = screen.getByLabelText('あ');
    expect(field).toHaveAttribute('type', 'password');
    const toggle = screen.getByRole('button', { name: '表示' });
    expect(toggle).toHaveAttribute('aria-controls', field.id);
    expect(toggle).toHaveAttribute('type', 'button');
    fireEvent.click(toggle);
    expect(field).toHaveAttribute('type', 'text');
    expect(field).toHaveValue('secret');
    fireEvent.click(screen.getByRole('button', { name: '非表示' }));
    expect(field).toHaveAttribute('type', 'password');
  });

  it('defaultVisible で表示状態から始まり、toggleLabels で文言を差し替えられる', () => {
    render(<PasswordInput label="あ" defaultVisible toggleLabels={{ show: 'みる', hide: 'かくす' }} />);
    expect(screen.getByLabelText('あ')).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'かくす' })).toBeInTheDocument();
  });

  it('制御: visible の持ち主は利用側で、押すと onVisibleChange に次の状態が渡る', () => {
    const onVisibleChange = vi.fn();
    const { rerender } = render(<PasswordInput label="あ" visible={false} onVisibleChange={onVisibleChange} />);
    fireEvent.click(screen.getByRole('button', { name: '表示' }));
    expect(onVisibleChange).toHaveBeenCalledWith(true);
    expect(screen.getByLabelText('あ')).toHaveAttribute('type', 'password');
    rerender(<PasswordInput label="あ" visible onVisibleChange={onVisibleChange} />);
    expect(screen.getByLabelText('あ')).toHaveAttribute('type', 'text');
  });

  it('error があると aria-invalid と aria-describedby でメッセージに結ぶ（Input と同じ）', () => {
    render(<PasswordInput label="あ" error="短すぎます" aria-describedby="hint" />);
    const field = screen.getByLabelText('あ');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const message = screen.getByText('短すぎます');
    expect(message).toHaveClass('rgu-input__error');
    expect((field.getAttribute('aria-describedby') ?? '').split(' ')).toEqual(['hint', message.id]);
  });

  it('error が無ければ aria-invalid・aria-describedby を出さない', () => {
    render(<PasswordInput label="あ" />);
    const field = screen.getByLabelText('あ');
    expect(field).not.toHaveAttribute('aria-invalid');
    expect(field).not.toHaveAttribute('aria-describedby');
  });

  it('disabled のとき入力欄も切り替えボタンも無効になる', () => {
    render(<PasswordInput label="あ" disabled />);
    expect(screen.getByLabelText('あ')).toBeDisabled();
    expect(screen.getByRole('button', { name: '表示' })).toBeDisabled();
  });

  it('入力値と onChange をそのまま受ける', () => {
    const onChange = vi.fn();
    render(<PasswordInput label="あ" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('あ'), { target: { value: 'abc' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
