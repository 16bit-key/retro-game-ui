import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Mentions, shiftMentions } from './Mentions';
import type { MentionsValue } from './Mentions';

const options = [
  { value: 'u1', label: 'たろう' },
  { value: 'u2', label: 'たまき' },
  { value: 'u3', label: 'はなこ' },
  { value: 'u4', label: 'ゆうた', disabled: true },
];

const area = () => screen.getByRole('combobox') as HTMLTextAreaElement;

/** Types text and puts the caret at the end (the same state as real browser input). */
function type(text: string, caret = text.length) {
  fireEvent.change(area(), { target: { value: text, selectionStart: caret, selectionEnd: caret } });
}

describe('Mentions', () => {
  it('textarea に combobox の役割と、ラベル結び付けが付き、候補は閉じて始まる', () => {
    const { container } = render(<Mentions label="コメント" options={options} />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-mentions');
    expect(screen.getByLabelText('コメント')).toBe(area());
    expect(area().tagName).toBe('TEXTAREA');
    expect(area()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('@ を打つと全候補、続けて打つと絞り込まれる', () => {
    render(<Mentions aria-label="コメント" options={options} />);
    type('こんにちは @');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(area()).toHaveAttribute('aria-expanded', 'true');
    type('こんにちは @たろ');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['たろう']);
  });

  it('単語の途中の @（メールアドレス等）では開かず、空白を挟むと閉じる', () => {
    render(<Mentions aria-label="コメント" options={options} />);
    type('abc@');
    expect(screen.queryByRole('listbox')).toBeNull();
    type('@は');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    type('@は ');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('候補をクリックすると @表示名 と空白に置き換わり、確定位置が記録される', () => {
    const onValueChange = vi.fn();
    render(<Mentions aria-label="コメント" options={options} onValueChange={onValueChange} />);
    type('やあ @たま');
    fireEvent.click(screen.getByRole('option', { name: 'たまき' }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      text: 'やあ @たまき ',
      mentions: [{ value: 'u2', label: 'たまき', start: 3, end: 7 }],
    });
    expect(area()).toHaveValue('やあ @たまき ');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('キーボード: 矢印で強調し、Enter で確定。強調の先頭は絞り込み直後から有効', () => {
    const onValueChange = vi.fn();
    render(<Mentions aria-label="コメント" options={options} onValueChange={onValueChange} />);
    type('@た');
    const first = screen.getByRole('option', { name: 'たろう' });
    expect(first).toHaveAttribute('data-active');
    expect(area()).toHaveAttribute('aria-activedescendant', first.id);
    fireEvent.keyDown(area(), { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'たまき' })).toHaveAttribute('data-active');
    fireEvent.keyDown(area(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenLastCalledWith({
      text: '@たまき ',
      mentions: [{ value: 'u2', label: 'たまき', start: 0, end: 4 }],
    });
  });

  it('候補が開いていない Enter は改行のまま（横取りしない）。Escape で閉じる', () => {
    render(<Mentions aria-label="コメント" options={options} />);
    type('こんにちは');
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true });
    area().dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false);
    type('@');
    fireEvent.keyDown(area(), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('無効な候補は選べず、強調もされない', () => {
    const onValueChange = vi.fn();
    render(<Mentions aria-label="コメント" options={options} onValueChange={onValueChange} />);
    type('@ゆ');
    expect(screen.getByRole('option', { name: 'ゆうた' })).toHaveAttribute('aria-disabled', 'true');
    expect(area()).not.toHaveAttribute('aria-activedescendant');
    fireEvent.click(screen.getByRole('option', { name: 'ゆうた' }));
    expect(onValueChange).toHaveBeenCalledTimes(1); // only the change from type
  });

  it('該当が無いときは emptyText を出す', () => {
    render(<Mentions aria-label="コメント" options={options} emptyText="だれもいません" />);
    type('@zzz');
    expect(screen.getByRole('status')).toHaveTextContent('だれもいません');
    expect(area()).toHaveAttribute('aria-expanded', 'true');
  });

  it('文章の途中（キャレットが前方）でも、その位置で確定し、後ろの文字と記録が追随する', () => {
    const onValueChange = vi.fn();
    render(
      <Mentions
        aria-label="コメント"
        options={options}
        defaultValue={{ text: 'おはよう @はなこ さん', mentions: [{ value: 'u3', label: 'はなこ', start: 5, end: 9 }] }}
        onValueChange={onValueChange}
      />,
    );
    type('@た おはよう @はなこ さん', 2);
    fireEvent.click(screen.getByRole('option', { name: 'たろう' }));
    const last = onValueChange.mock.calls.at(-1)![0] as MentionsValue;
    expect(last.text).toBe('@たろう おはよう @はなこ さん');
    expect(last.text.slice(10, 14)).toBe('@はなこ');
    expect(last.mentions.map((m) => [m.value, m.start, m.end])).toEqual([
      ['u1', 0, 4],
      ['u3', 10, 14],
    ]);
  });

  it('確定したあとの編集: 前を書き足すと位置が追随し、メンション自体を壊すと記録が外れる', () => {
    const value: MentionsValue = { text: 'やあ @たまき ね', mentions: [{ value: 'u2', label: 'たまき', start: 3, end: 7 }] };
    expect(shiftMentions(value.text, 'ええ、やあ @たまき ね', value.mentions)).toEqual([
      { value: 'u2', label: 'たまき', start: 6, end: 10 },
    ]);
    expect(shiftMentions(value.text, 'やあ @たま ね', value.mentions)).toEqual([]);
    expect(shiftMentions(value.text, 'やあ @たまき ねえ', value.mentions)).toEqual(value.mentions);
    expect(shiftMentions(value.text, value.text, value.mentions)).toBe(value.mentions);
  });

  it('制御: 親が持つ値が表示を決め、確定が反映される', () => {
    function Host() {
      const [v, setV] = useState<MentionsValue>({ text: '', mentions: [] });
      return (
        <>
          <Mentions aria-label="コメント" options={options} value={v} onValueChange={setV} />
          <output>{v.mentions.map((m) => m.label).join(',')}</output>
        </>
      );
    }
    render(<Host />);
    type('@はな');
    fireEvent.keyDown(area(), { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveTextContent('はなこ');
    expect(area()).toHaveValue('@はなこ ');
    expect(area().selectionStart).toBe(5);
  });

  it('trigger を変えられる', () => {
    render(<Mentions aria-label="コメント" options={options} trigger="#" />);
    type('@');
    expect(screen.queryByRole('listbox')).toBeNull();
    type('#は');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['はなこ']);
  });

  it('フォーカスが外れると閉じ、disabled では入力できない', () => {
    const { rerender } = render(<Mentions aria-label="コメント" options={options} />);
    type('@');
    fireEvent.blur(area());
    expect(screen.queryByRole('listbox')).toBeNull();
    rerender(<Mentions aria-label="コメント" options={options} disabled />);
    expect(area()).toBeDisabled();
  });
});
