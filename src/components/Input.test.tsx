import { fireEvent, render, screen } from '@testing-library/react';
import { Input } from './Input';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const inputCss = readCss('components/input.css');

describe('Input', () => {
  it('div.rgu-input の中に label と input を描画し、label と input を結ぶ', () => {
    const { container } = render(<Input label="なまえ" />);
    expect(container.firstElementChild).toHaveClass('rgu-input');
    const input = screen.getByLabelText('なまえ');
    expect(input).toHaveClass('rgu-input__field');
    expect(screen.getByText('なまえ')).toHaveClass('rgu-input__label');
  });

  it('label も error も無ければ input だけを描画する', () => {
    const { container } = render(<Input aria-label="x" />);
    expect(container.querySelector('label')).toBeNull();
    expect(container.querySelector('.rgu-input__error')).toBeNull();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('props の id を優先する', () => {
    render(<Input label="なまえ" id="my-id" />);
    expect(screen.getByLabelText('なまえ')).toHaveAttribute('id', 'my-id');
  });

  it('error があると aria-invalid と aria-describedby でメッセージに結ぶ', () => {
    render(<Input label="なまえ" error="必須です" />);
    const input = screen.getByLabelText('なまえ');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const message = screen.getByText('必須です');
    expect(message).toHaveClass('rgu-input__error');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(input).toHaveAccessibleDescription('必須です');
  });

  it('利用側の aria-describedby と error の id を結合する', () => {
    render(
      <>
        <p id="hint">ヒント</p>
        <Input label="なまえ" aria-describedby="hint" error="必須です" />
      </>,
    );
    const input = screen.getByLabelText('なまえ');
    const message = screen.getByText('必須です');
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids).toEqual(['hint', message.id]);
  });

  it('error が無ければ利用側の aria-describedby だけを通し、両方無ければ属性を出さない', () => {
    const { rerender } = render(<Input label="なまえ" aria-describedby="hint" />);
    expect(screen.getByLabelText('なまえ')).toHaveAttribute('aria-describedby', 'hint');
    rerender(<Input label="なまえ" />);
    expect(screen.getByLabelText('なまえ')).not.toHaveAttribute('aria-describedby');
  });

  it('入力値・onChange・disabled・type をそのまま受ける', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Input label="な" type="password" defaultValue="a" onChange={onChange} />);
    const input = screen.getByLabelText('な');
    expect(input).toHaveAttribute('type', 'password');
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    rerender(<Input label="な" disabled />);
    expect(screen.getByLabelText('な')).toBeDisabled();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + inputCss);
    render(
      <ThemeProvider>
        <Input label="なまえ" error="x" />
      </ThemeProvider>,
    );
    const input = screen.getByLabelText('なまえ');
    expect(resolveToken(input, '--rgu-color-danger')).toBe('#ef5340');
    expect(resolveToken(input, '--rgu-color-accent')).toBe('#d9a441');
  });
});
