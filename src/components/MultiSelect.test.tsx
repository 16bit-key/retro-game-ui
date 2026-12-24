import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { MultiSelect } from './MultiSelect';

const options = [
  { value: 'fire', label: 'ほのお' },
  { value: 'ice', label: 'こおり' },
  { value: 'wind', label: 'かぜ' },
  { value: 'dark', label: 'やみ', disabled: true },
];

const input = () => screen.getByRole('combobox');

describe('MultiSelect', () => {
  it('rgu-multiselect のクラスで、選択中の値を小片として入力欄に並べる', () => {
    const { container } = render(<MultiSelect label="ぞくせい" options={options} defaultValue={['fire', 'wind']} />);
    expect(container.firstElementChild).toHaveClass('rgu-combo', 'rgu-multiselect');
    expect(container.querySelectorAll('.rgu-multiselect__chip')).toHaveLength(2);
    expect(screen.getByLabelText('ぞくせい')).toBe(input());
  });

  it('候補リストは aria-multiselectable で、選択中は aria-selected', () => {
    render(<MultiSelect aria-label="ぞくせい" options={options} defaultValue={['ice']} />);
    fireEvent.click(input());
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    expect(screen.getByRole('option', { name: 'こおり' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'ほのお' })).toHaveAttribute('aria-selected', 'false');
  });

  it('候補を選んでも閉じず、続けて選べる。選び直すと外れる', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="ぞくせい" options={options} onValueChange={onValueChange} />);
    fireEvent.click(input());
    fireEvent.click(screen.getByRole('option', { name: 'ほのお' }));
    fireEvent.click(screen.getByRole('option', { name: 'かぜ' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['fire', 'wind']);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'ほのお' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['wind']);
  });

  it('検索で絞り込み、Enter で強調中の候補を選ぶと入力が空に戻る', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="ぞくせい" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'こ' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['こおり']);
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['ice']);
    expect(input()).toHaveValue('');
  });

  it('絞り込んで選んだあと、強調位置は先頭の候補へ作り直され、別の候補を選んでしまわない', () => {
    const onValueChange = vi.fn();
    const items = [
      { value: 'a', label: 'りんご' },
      { value: 'b', label: 'ぶどう' },
      { value: 'c', label: 'れもん' },
      { value: 'd', label: 'めろん' },
    ];
    render(<MultiSelect aria-label="くだもの" options={items} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'ん' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['りんご', 'れもん', 'めろん']);
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenLastCalledWith(['c']);
    // The first of all candidates, once filtering is cleared, is highlighted, and aria-activedescendant also points to the same candidate
    const first = screen.getByRole('option', { name: 'りんご' });
    expect(first).toHaveAttribute('data-active');
    expect(input()).toHaveAttribute('aria-activedescendant', first.id);
    expect(screen.getByRole('option', { name: 'ぶどう' })).not.toHaveAttribute('data-active');
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenLastCalledWith(['c', 'a']);
  });

  it('小片の削除ボタンで選択が外れる', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="ぞくせい" options={options} defaultValue={['fire', 'ice']} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: '削除 ほのお' }));
    expect(onValueChange).toHaveBeenCalledWith(['ice']);
    expect(screen.queryByRole('button', { name: '削除 ほのお' })).toBeNull();
  });

  it('入力が空のとき Backspace で最後の小片を外す', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="ぞくせい" options={options} defaultValue={['fire', 'ice']} onValueChange={onValueChange} />);
    fireEvent.keyDown(input(), { key: 'Backspace' });
    expect(onValueChange).toHaveBeenCalledWith(['fire']);
  });

  it('入力に文字があるときの Backspace では小片を外さない', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="ぞくせい" options={options} defaultValue={['fire']} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'こ' } });
    fireEvent.keyDown(input(), { key: 'Backspace' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('候補が無いときは空表示。Esc で閉じる', () => {
    render(<MultiSelect aria-label="ぞくせい" options={options} />);
    fireEvent.change(input(), { target: { value: 'zzz' } });
    expect(screen.getByRole('status')).toHaveTextContent('該当なし');
    fireEvent.change(input(), { target: { value: '' } });
    fireEvent.keyDown(input(), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState<string[]>(['wind']);
      return <MultiSelect aria-label="ぞくせい" options={options} value={v} onValueChange={setV} />;
    }
    const { container } = render(<Controlled />);
    fireEvent.click(input());
    fireEvent.click(screen.getByRole('option', { name: 'ほのお' }));
    expect(container.querySelectorAll('.rgu-multiselect__chip')).toHaveLength(2);
  });

  it('disabled のときは削除ボタンも無効', () => {
    render(<MultiSelect aria-label="ぞくせい" options={options} defaultValue={['fire']} disabled />);
    expect(screen.getByRole('button', { name: '削除 ほのお' })).toBeDisabled();
    expect(input()).toBeDisabled();
  });
});
