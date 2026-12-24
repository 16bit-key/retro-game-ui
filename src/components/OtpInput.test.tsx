import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { OtpInput } from './OtpInput';

const cells = () => screen.getAllByRole('textbox') as HTMLInputElement[];
const values = () => cells().map((c) => c.value).join('|');

function paste(el: HTMLElement, text: string) {
  const event = createEvent.paste(el, { clipboardData: { getData: () => text } });
  fireEvent(el, event);
}

describe('OtpInput', () => {
  it('length 個の入力欄を group の中に描画し、桁ごとに名前を持つ', () => {
    const { container } = render(<OtpInput aria-label="コード" length={4} />);
    expect(container.firstElementChild).toHaveClass('rgu-otp');
    expect(screen.getByRole('group', { name: 'コード' })).toBeInTheDocument();
    expect(cells()).toHaveLength(4);
    expect(cells()[2]).toHaveAccessibleName('桁 3');
    expect(cells()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    expect(cells()[0]).toHaveAttribute('inputmode', 'numeric');
  });

  it('入力すると次の桁へ進む', () => {
    render(<OtpInput length={4} />);
    cells()[0]!.focus();
    fireEvent.change(cells()[0]!, { target: { value: '1' } });
    expect(cells()[1]).toHaveFocus();
    fireEvent.change(cells()[1]!, { target: { value: '2' } });
    expect(values()).toBe('1|2||');
    expect(cells()[2]).toHaveFocus();
  });

  it('数字以外は受け付けない（numeric=false なら受け付ける）', () => {
    const { rerender } = render(<OtpInput length={3} />);
    fireEvent.change(cells()[0]!, { target: { value: 'a' } });
    expect(values()).toBe('||');
    rerender(<OtpInput length={3} numeric={false} />);
    fireEvent.change(cells()[0]!, { target: { value: 'a' } });
    expect(values()).toBe('a||');
  });

  it('貼り付けで一括入力し、最後の桁の次（または末尾）へフォーカスする', () => {
    const onComplete = vi.fn();
    render(<OtpInput length={4} onComplete={onComplete} />);
    paste(cells()[0]!, '12-34');
    expect(values()).toBe('1|2|3|4');
    expect(cells()[3]).toHaveFocus();
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('途中の桁への貼り付けは、その桁から上書きする', () => {
    render(<OtpInput length={5} defaultValue="12" />);
    paste(cells()[1]!, '9876');
    expect(values()).toBe('1|9|8|7|6');
  });

  it('Backspace: 文字がある桁はその文字を消し、空の桁なら前の桁へ戻って消す', () => {
    render(<OtpInput length={4} defaultValue="123" />);
    cells()[3]!.focus();
    fireEvent.keyDown(cells()[3]!, { key: 'Backspace' });
    expect(values()).toBe('1|2||');
    expect(cells()[2]).toHaveFocus();
    fireEvent.keyDown(cells()[2]!, { key: 'Backspace' });
    expect(values()).toBe('1|||');
    expect(cells()[1]).toHaveFocus();
  });

  it('矢印キーで桁を移動する', () => {
    render(<OtpInput length={3} defaultValue="12" />);
    cells()[1]!.focus();
    fireEvent.keyDown(cells()[1]!, { key: 'ArrowRight' });
    expect(cells()[2]).toHaveFocus();
    fireEvent.keyDown(cells()[2]!, { key: 'ArrowLeft' });
    expect(cells()[1]).toHaveFocus();
  });

  it('全桁が埋まったときだけ onComplete を呼ぶ', () => {
    const onComplete = vi.fn();
    render(<OtpInput length={2} onComplete={onComplete} />);
    fireEvent.change(cells()[0]!, { target: { value: '1' } });
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.change(cells()[1]!, { target: { value: '2' } });
    expect(onComplete).toHaveBeenCalledWith('12');
  });

  it('制御: value の持ち主は利用側で、onValueChange が文字列で届く', () => {
    function Controlled() {
      const [v, setV] = useState('');
      return (
        <>
          <OtpInput length={3} value={v} onValueChange={setV} />
          <output>{v}</output>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.change(cells()[0]!, { target: { value: '7' } });
    fireEvent.change(cells()[1]!, { target: { value: '8' } });
    expect(screen.getByRole('status')).toHaveTextContent('78');
    expect(values()).toBe('7|8|');
  });

  it('disabled では全桁が無効になる', () => {
    render(<OtpInput length={3} disabled />);
    for (const c of cells()) expect(c).toBeDisabled();
  });
});
