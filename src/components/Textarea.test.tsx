import { fireEvent, render, screen } from '@testing-library/react';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('div.rgu-input の中に label と textarea を描画し、結ぶ', () => {
    const { container } = render(<Textarea label="めも" />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-textarea');
    const field = screen.getByLabelText('めも');
    expect(field.tagName).toBe('TEXTAREA');
    expect(field).toHaveClass('rgu-input__field', 'rgu-textarea__field');
    expect(screen.getByText('めも')).toHaveClass('rgu-input__label');
  });

  it('label も error も無ければ textarea だけを描画する', () => {
    const { container } = render(<Textarea aria-label="x" />);
    expect(container.querySelector('label')).toBeNull();
    expect(container.querySelector('.rgu-input__error')).toBeNull();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('props の id を優先する', () => {
    render(<Textarea label="めも" id="my-id" />);
    expect(screen.getByLabelText('めも')).toHaveAttribute('id', 'my-id');
  });

  it('error があると aria-invalid と aria-describedby でメッセージに結ぶ', () => {
    render(<Textarea label="めも" error="必須です" />);
    const field = screen.getByLabelText('めも');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const message = screen.getByText('必須です');
    expect(message).toHaveClass('rgu-input__error');
    expect(field.getAttribute('aria-describedby')).toBe(message.id);
    expect(field).toHaveAccessibleDescription('必須です');
  });

  it('利用側の aria-describedby と error の id を結合し、error が無ければ利用側のものだけを通す', () => {
    const { rerender } = render(
      <>
        <p id="hint">ヒント</p>
        <Textarea label="めも" aria-describedby="hint" error="必須です" />
      </>,
    );
    const message = screen.getByText('必須です');
    expect((screen.getByLabelText('めも').getAttribute('aria-describedby') ?? '').split(' ')).toEqual(['hint', message.id]);
    rerender(<Textarea label="めも" aria-describedby="hint" />);
    expect(screen.getByLabelText('めも')).toHaveAttribute('aria-describedby', 'hint');
    rerender(<Textarea label="めも" />);
    expect(screen.getByLabelText('めも')).not.toHaveAttribute('aria-describedby');
  });

  it('入力値・onChange・rows・disabled をそのまま受ける', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Textarea label="め" rows={5} defaultValue="a" onChange={onChange} />);
    const field = screen.getByLabelText('め');
    expect(field).toHaveAttribute('rows', '5');
    fireEvent.change(field, { target: { value: 'abc' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    rerender(<Textarea label="め" disabled />);
    expect(screen.getByLabelText('め')).toBeDisabled();
  });
});
