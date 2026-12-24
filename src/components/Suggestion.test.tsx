import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Suggestion } from './Suggestion';

const items = [
  { value: 'help', label: 'ヘルプ', description: '使い方を見る' },
  { value: 'heal', label: 'かいふく', description: '体力を戻す' },
  { value: 'save', label: 'セーブ' },
  { value: 'quit', label: 'やめる', disabled: true },
];

const field = () => screen.getByRole('combobox') as HTMLInputElement;
const type = (text: string) => fireEvent.change(field(), { target: { value: text } });

describe('Suggestion', () => {
  it('input に combobox の役割とラベル結び付けが付き、候補は閉じて始まる', () => {
    const { container } = render(<Suggestion label="コマンド" items={items} />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-suggestion');
    expect(screen.getByLabelText('コマンド')).toBe(field());
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('先頭の / で全候補が開き、続けて打つと絞り込まれる', () => {
    render(<Suggestion aria-label="コマンド" items={items} />);
    type('/');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    type('/he');
    expect(screen.getAllByRole('option')).toHaveLength(2);
    type('/sa');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['セーブ']);
  });

  it('先頭以外の / や、空白を含む入力では開かない', () => {
    render(<Suggestion aria-label="コマンド" items={items} />);
    type('こんにちは /');
    expect(screen.queryByRole('listbox')).toBeNull();
    type('/help ');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('候補の補足文が表示される', () => {
    render(<Suggestion aria-label="コマンド" items={items} />);
    type('/');
    expect(screen.getByText('使い方を見る')).toHaveClass('rgu-suggestion__description');
  });

  it('該当なしのときは emptyText を status で出す', () => {
    render(<Suggestion aria-label="コマンド" items={items} emptyText="ないよ" />);
    type('/zzz');
    expect(screen.getByRole('status')).toHaveTextContent('ないよ');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('クリックで /値 と空白に置き換わり、onSelect・onValueChange が呼ばれて閉じる', () => {
    const onSelect = vi.fn();
    const onValueChange = vi.fn();
    render(<Suggestion aria-label="コマンド" items={items} onSelect={onSelect} onValueChange={onValueChange} />);
    type('/sa');
    fireEvent.click(screen.getByRole('option', { name: 'セーブ' }));
    expect(onSelect).toHaveBeenCalledWith(items[2]);
    expect(onValueChange).toHaveBeenLastCalledWith('/save ');
    expect(field()).toHaveValue('/save ');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('矢印キーで強調が動き（無効項目は飛ばす）、Enter で確定する', () => {
    const onSelect = vi.fn();
    render(<Suggestion aria-label="コマンド" items={items} onSelect={onSelect} />);
    type('/');
    const options = screen.getAllByRole('option');
    expect(field()).toHaveAttribute('aria-activedescendant', options[0]!.id);
    fireEvent.keyDown(field(), { key: 'ArrowDown' });
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(field(), { key: 'ArrowDown' });
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(field(), { key: 'ArrowDown' });
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(field(), { key: 'ArrowUp' });
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(items[1]);
    expect(field()).toHaveValue('/heal ');
  });

  it('Escape で閉じ、打ち直すと再び開く。Tab でも確定できる', () => {
    const onSelect = vi.fn();
    render(<Suggestion aria-label="コマンド" items={items} onSelect={onSelect} />);
    type('/h');
    fireEvent.keyDown(field(), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    type('/he');
    expect(screen.getAllByRole('option')).toHaveLength(2);
    fireEvent.keyDown(field(), { key: 'Tab' });
    expect(onSelect).toHaveBeenCalledWith(items[0]);
  });

  it('IME の変換中は Enter・Tab・矢印で候補を確定・移動しない', () => {
    const onSelect = vi.fn();
    const onValueChange = vi.fn();
    const jaItems = [{ value: 'heal', label: 'かいふく', keywords: 'heal ほいみ かいふく' }, items[2]!];
    render(<Suggestion aria-label="コマンド" items={jaItems} onSelect={onSelect} onValueChange={onValueChange} />);
    type('/ほ');
    onValueChange.mockClear();
    const options = screen.getAllByRole('option');
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
    fireEvent.keyDown(field(), { key: 'Tab', isComposing: true });
    fireEvent.keyDown(field(), { key: 'ArrowDown', isComposing: true });
    fireEvent.keyDown(field(), { key: 'Enter', keyCode: 229 });
    expect(onSelect).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue('/ほ');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    // Once composition ends, it can be confirmed as usual
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('無効項目はクリックしても確定しない', () => {
    const onSelect = vi.fn();
    render(<Suggestion aria-label="コマンド" items={items} onSelect={onSelect} />);
    type('/qu');
    const option = screen.getByRole('option', { name: 'やめる' });
    expect(option).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(option);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('フォーカスが外れると閉じる', () => {
    const onBlur = vi.fn();
    render(<Suggestion aria-label="コマンド" items={items} onBlur={onBlur} />);
    type('/');
    fireEvent.blur(field());
    expect(onBlur).toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('keywords があればそちらで絞り込み、trigger を変えられる', () => {
    render(
      <Suggestion
        aria-label="コマンド"
        trigger="!"
        items={[{ value: 'a', label: 'エー', keywords: 'alpha' }]}
      />,
    );
    type('/');
    expect(screen.queryByRole('listbox')).toBeNull();
    type('!alp');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('制御モードでは value が入力欄の持ち主になる', () => {
    function Controlled() {
      const [v, setV] = useState('/he');
      return (
        <>
          <Suggestion aria-label="コマンド" items={items} value={v} onValueChange={setV} />
          <output>{v}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(field()).toHaveValue('/he');
    fireEvent.click(screen.getByRole('option', { name: /ヘルプ/ }));
    expect(screen.getByRole('status', { hidden: true }).textContent).toBe('/help ');
    expect(field()).toHaveValue('/help ');
  });

  it('非制御モードでは defaultValue から始まる', () => {
    render(<Suggestion aria-label="コマンド" items={items} defaultValue="/sa" />);
    expect(field()).toHaveValue('/sa');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('disabled では入力できず、候補も開かない', () => {
    render(<Suggestion aria-label="コマンド" items={items} defaultValue="/" disabled />);
    expect(field()).toBeDisabled();
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('error で aria-invalid とメッセージの結び付けが付く', () => {
    render(<Suggestion aria-label="コマンド" items={items} error="未対応のコマンドです" />);
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    const message = screen.getByText('未対応のコマンドです');
    expect(field().getAttribute('aria-describedby')).toContain(message.id);
  });
});
