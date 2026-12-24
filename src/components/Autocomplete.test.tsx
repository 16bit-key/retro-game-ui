import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Autocomplete } from './Autocomplete';

const options = [
  { value: 'sword', label: 'どうのつるぎ' },
  { value: 'shield', label: 'どうのたて' },
  { value: 'herb', label: 'やくそう' },
  { value: 'key', label: 'かぎ', disabled: true },
];

const input = () => screen.getByRole('combobox');

describe('Autocomplete', () => {
  it('入力欄は combobox で、閉じている間は listbox を出さない', () => {
    const { container } = render(<Autocomplete label="どうぐ" options={options} />);
    expect(container.firstElementChild).toHaveClass('rgu-combo', 'rgu-autocomplete');
    expect(screen.getByLabelText('どうぐ')).toBe(input());
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('クリックで候補が開き、入力で絞り込まれる', () => {
    render(<Autocomplete aria-label="どうぐ" options={options} />);
    fireEvent.click(input());
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['どうのつるぎ', 'どうのたて']);
  });

  it('矢印キーで強調が動き、Enter で選択して閉じる', () => {
    const onValueChange = vi.fn();
    render(<Autocomplete aria-label="どうぐ" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    const [first, second] = screen.getAllByRole('option');
    expect(input()).toHaveAttribute('aria-activedescendant', first!.id);
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    expect(input()).toHaveAttribute('aria-activedescendant', second!.id);
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('shield');
    expect(input()).toHaveValue('どうのたて');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('無効な候補は矢印キーで飛ばされ、クリックしても選べない', () => {
    const onValueChange = vi.fn();
    render(<Autocomplete aria-label="どうぐ" options={options} onValueChange={onValueChange} />);
    fireEvent.click(input());
    fireEvent.keyDown(input(), { key: 'ArrowUp' });
    expect(input()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'やくそう' }).id);
    expect(screen.getByRole('option', { name: 'かぎ' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('option', { name: 'かぎ' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Esc で閉じる', () => {
    render(<Autocomplete aria-label="どうぐ" options={options} />);
    fireEvent.click(input());
    fireEvent.keyDown(input(), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('候補が無いときは空表示を出す（emptyText で差し替え可）', () => {
    const { rerender } = render(<Autocomplete aria-label="どうぐ" options={options} />);
    fireEvent.change(input(), { target: { value: 'zzz' } });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('該当なし');
    rerender(<Autocomplete aria-label="どうぐ" options={options} emptyText="ありません" />);
    expect(screen.getByRole('status')).toHaveTextContent('ありません');
  });

  it('非制御: defaultValue の表示名が入り、選択中の候補は aria-selected になる', () => {
    render(<Autocomplete aria-label="どうぐ" options={options} defaultValue="herb" />);
    expect(input()).toHaveValue('やくそう');
    fireEvent.click(input());
    expect(screen.getByRole('option', { name: 'やくそう' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'どうのたて' })).toHaveAttribute('aria-selected', 'false');
  });

  it('候補に無い文字のまま離れると、選択中の表示へ戻る', () => {
    render(<Autocomplete aria-label="どうぐ" options={options} defaultValue="herb" />);
    fireEvent.change(input(), { target: { value: 'あいう' } });
    fireEvent.blur(input());
    expect(input()).toHaveValue('やくそう');
  });

  it('入力を空にすると選択が外れる', () => {
    const onValueChange = vi.fn();
    render(<Autocomplete aria-label="どうぐ" options={options} defaultValue="herb" onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: '' } });
    expect(onValueChange).toHaveBeenCalledWith('');
  });

  it('制御: value の持ち主は利用側で、外からの変更が表示に反映される', () => {
    function Controlled() {
      const [v, setV] = useState('sword');
      return (
        <>
          <Autocomplete aria-label="どうぐ" options={options} value={v} onValueChange={setV} />
          <button type="button" onClick={() => setV('herb')}>
            切替
          </button>
        </>
      );
    }
    render(<Controlled />);
    expect(input()).toHaveValue('どうのつるぎ');
    fireEvent.click(screen.getByRole('button', { name: '切替' }));
    expect(input()).toHaveValue('やくそう');
  });

  it('親が再描画して options の参照が変わっても、入力中の文字は消えない', () => {
    function Parent() {
      const [n, setN] = useState(0);
      return (
        <>
          <button onClick={() => setN(n + 1)}>再描画</button>
          <Autocomplete aria-label="そうび" options={[...options]} defaultValue="sword" />
        </>
      );
    }
    render(<Parent />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    fireEvent.click(screen.getByRole('button', { name: '再描画' }));
    expect(input()).toHaveValue('どうの');
  });

  it('value を先に渡して候補が後から届いたら、選択中の表示名へ揃える', () => {
    const { rerender } = render(<Autocomplete aria-label="そうび" options={[]} value="sword" />);
    expect(input()).toHaveValue('');
    rerender(<Autocomplete aria-label="そうび" options={options} value="sword" />);
    expect(input()).toHaveValue('どうのつるぎ');
  });

  it('候補が後から届いても、入力中の文字は消さない', () => {
    const { rerender } = render(<Autocomplete aria-label="そうび" options={[]} value="sword" />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    rerender(<Autocomplete aria-label="そうび" options={options} value="sword" />);
    expect(input()).toHaveValue('どうの');
  });

  it('入力を終えて離れたあとに表示名が変わったら、揃え直す', () => {
    const { rerender } = render(<Autocomplete aria-label="そうび" options={options} value="sword" />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    fireEvent.blur(input());
    expect(input()).toHaveValue('どうのつるぎ');
    rerender(
      <Autocomplete aria-label="そうび" options={[{ value: 'sword', label: 'ひかりのつるぎ' }]} value="sword" />,
    );
    expect(input()).toHaveValue('ひかりのつるぎ');
  });

  it('disabled のときは開かない', () => {
    render(<Autocomplete aria-label="どうぐ" options={options} disabled />);
    fireEvent.click(input());
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(input()).toBeDisabled();
  });
});
