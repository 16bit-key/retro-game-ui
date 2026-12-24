import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { TagsInput } from './TagsInput';

const options = [
  { value: 'fire', label: 'ほのお' },
  { value: 'ice', label: 'こおり' },
  { value: 'wind', label: 'かぜ' },
  { value: 'dark', label: 'やみ', disabled: true },
];

const input = () => screen.getByRole('combobox');
const chips = (container: HTMLElement) => [...container.querySelectorAll('.rgu-tagsinput__chip')].map((c) => c.textContent);

describe('TagsInput', () => {
  it('rgu-tagsinput のクラスで、ラベルが入力欄に結ばれ、候補が無ければ何も開かない', () => {
    const { container } = render(<TagsInput label="タグ" defaultValue={['a', 'b']} />);
    expect(container.firstElementChild).toHaveClass('rgu-combo', 'rgu-tagsinput');
    expect(screen.getByLabelText('タグ')).toBe(input());
    expect(container.querySelectorAll('.rgu-tagsinput__chip')).toHaveLength(2);
    fireEvent.click(input());
    fireEvent.change(input(), { target: { value: 'zzz' } });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(input()).toHaveAttribute('aria-expanded', 'false');
  });

  it('Enter で入力した文字をタグとして確定し、入力欄が空に戻る', () => {
    const onValueChange = vi.fn();
    const { container } = render(<TagsInput aria-label="タグ" onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'ねこ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['ねこ']);
    expect(chips(container)).toEqual(['ねこ']);
    expect(input()).toHaveValue('');
  });

  it('空や空白だけの Enter では確定しない。前後の空白は削る', () => {
    const onValueChange = vi.fn();
    render(<TagsInput aria-label="タグ" onValueChange={onValueChange} />);
    fireEvent.keyDown(input(), { key: 'Enter' });
    fireEvent.change(input(), { target: { value: '   ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.change(input(), { target: { value: '  いぬ ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['いぬ']);
  });

  it('カンマで確定し、残りは入力欄に残る（貼り付けの複数分も一度に確定）', () => {
    const onValueChange = vi.fn();
    render(<TagsInput aria-label="タグ" onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'ねこ,' } });
    expect(onValueChange).toHaveBeenLastCalledWith(['ねこ']);
    expect(input()).toHaveValue('');
    fireEvent.change(input(), { target: { value: 'いぬ, とり ,さか' } });
    expect(onValueChange).toHaveBeenLastCalledWith(['ねこ', 'いぬ', 'とり']);
    expect(input()).toHaveValue('さか');
  });

  it('同じタグは重複しない（allowDuplicates で許せる）', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<TagsInput aria-label="タグ" defaultValue={['ねこ']} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'ねこ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<TagsInput aria-label="タグ" defaultValue={['ねこ']} allowDuplicates onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'ねこ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['ねこ', 'ねこ']);
  });

  it('小片の削除ボタンと、入力が空のときの Backspace でタグが外れる', () => {
    const onValueChange = vi.fn();
    render(<TagsInput aria-label="タグ" defaultValue={['a', 'b', 'c']} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: '削除 b' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'c']);
    fireEvent.keyDown(input(), { key: 'Backspace' });
    expect(onValueChange).toHaveBeenLastCalledWith(['a']);
    fireEvent.change(input(), { target: { value: 'x' } });
    fireEvent.keyDown(input(), { key: 'Backspace' });
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('候補があれば絞り込んで出し、選ぶとタグになる。選択済みは出ない', () => {
    const onValueChange = vi.fn();
    const { container } = render(<TagsInput aria-label="タグ" options={options} onValueChange={onValueChange} />);
    fireEvent.click(input());
    expect(screen.getAllByRole('option')).toHaveLength(4);
    fireEvent.change(input(), { target: { value: 'こ' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['こおり']);
    fireEvent.click(screen.getByRole('option', { name: 'こおり' }));
    expect(onValueChange).toHaveBeenCalledWith(['ice']);
    // Show the display name, not the value, in the chip
    expect(chips(container)).toEqual(['こおり']);
    fireEvent.click(input());
    expect(screen.queryByRole('option', { name: 'こおり' })).toBeNull();
  });

  it('候補があっても、強調していなければ Enter は入力文字そのものを確定する', () => {
    const onValueChange = vi.fn();
    render(<TagsInput aria-label="タグ" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'こ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['こ']);
  });

  it('候補を矢印キーで強調して Enter で選べる。無効な候補は飛ばす', () => {
    const onValueChange = vi.fn();
    render(<TagsInput aria-label="タグ" options={options} onValueChange={onValueChange} />);
    fireEvent.keyDown(input(), { key: 'ArrowDown' }); // open
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    expect(input()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'こおり' }).id);
    expect(screen.getByRole('option', { name: 'やみ' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['ice']);
  });

  it('候補があって 0 件のとき、emptyText を渡したときだけ表示する', () => {
    const { rerender } = render(<TagsInput aria-label="タグ" options={options} />);
    fireEvent.change(input(), { target: { value: 'zzz' } });
    expect(screen.queryByRole('status')).toBeNull();
    rerender(<TagsInput aria-label="タグ" options={options} emptyText="なし" />);
    expect(screen.getByRole('status')).toHaveTextContent('なし');
  });

  it('制御: value が表示を決め、親が状態を持てば増減が反映される', () => {
    function Host() {
      const [v, setV] = useState<string[]>(['a']);
      return (
        <>
          <TagsInput aria-label="タグ" value={v} onValueChange={setV} />
          <output>{v.join('|')}</output>
        </>
      );
    }
    render(<Host />);
    fireEvent.change(input(), { target: { value: 'b' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveTextContent('a|b');
  });

  it('制御: 親が変えなければタグは増えない', () => {
    const onValueChange = vi.fn();
    const { container } = render(<TagsInput aria-label="タグ" value={['a']} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'b' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['a', 'b']);
    expect(chips(container)).toEqual(['a']);
  });

  it('disabled のときは入力も削除もできない', () => {
    const { container } = render(<TagsInput aria-label="タグ" defaultValue={['a']} disabled />);
    expect(input()).toBeDisabled();
    expect(container.querySelector('.rgu-tagsinput__remove')).toBeDisabled();
  });
});
