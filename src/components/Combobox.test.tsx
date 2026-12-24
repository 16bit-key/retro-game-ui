import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Combobox } from './Combobox';

const options = [
  { value: 'sword', label: 'どうのつるぎ' },
  { value: 'shield', label: 'どうのたて' },
  { value: 'herb', label: 'やくそう' },
];

const input = () => screen.getByRole('combobox');

describe('Combobox', () => {
  it('rgu-combobox のクラスで、combobox と listbox を描画する', () => {
    const { container } = render(<Combobox label="なまえ" options={options} />);
    expect(container.firstElementChild).toHaveClass('rgu-combo', 'rgu-combobox');
    fireEvent.click(screen.getByLabelText('なまえ'));
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('入力しただけでは先頭候補を選ばない。Enter は入力した文字そのものを確定する', () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="なまえ" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    expect(input()).not.toHaveAttribute('aria-activedescendant');
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('どうの');
    expect(input()).toHaveValue('どうの');
  });

  it('矢印キーで強調した候補は Enter で選ぶ（value は候補の value）', () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="なまえ" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('shield');
    expect(input()).toHaveValue('どうのたて');
  });

  it('表示名と完全に一致する文字は、その候補として確定される', () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="なまえ" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'やくそう' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('herb');
  });

  it('フォーカスが外れると入力中の文字を確定する', () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="なまえ" options={options} onValueChange={onValueChange} />);
    fireEvent.change(input(), { target: { value: 'じぶんの名前' } });
    fireEvent.blur(input());
    expect(onValueChange).toHaveBeenCalledWith('じぶんの名前');
  });

  it('候補が無いときは空表示（確定の案内）を出す', () => {
    render(<Combobox aria-label="なまえ" options={options} />);
    fireEvent.change(input(), { target: { value: 'zzz' } });
    expect(screen.getByRole('status')).toHaveTextContent('Enter で確定');
  });

  it('親が再描画して options の参照が変わっても、入力中の文字は消えない', () => {
    function Parent() {
      const [n, setN] = useState(0);
      return (
        <>
          <button onClick={() => setN(n + 1)}>再描画</button>
          <Combobox aria-label="そうび" options={[...options]} defaultValue="sword" />
        </>
      );
    }
    render(<Parent />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    fireEvent.click(screen.getByRole('button', { name: '再描画' }));
    expect(input()).toHaveValue('どうの');
  });

  it('value を先に渡して候補が後から届いたら、選択中の表示名へ揃える', () => {
    const { rerender } = render(<Combobox aria-label="そうび" options={[]} value="sword" />);
    expect(input()).toHaveValue('sword');
    rerender(<Combobox aria-label="そうび" options={options} value="sword" />);
    expect(input()).toHaveValue('どうのつるぎ');
  });

  it('候補が後から届いても、入力中の文字は消さない', () => {
    const { rerender } = render(<Combobox aria-label="そうび" options={[]} value="sword" />);
    fireEvent.change(input(), { target: { value: 'どうの' } });
    rerender(<Combobox aria-label="そうび" options={options} value="sword" />);
    expect(input()).toHaveValue('どうの');
  });

  it('Esc で閉じる', () => {
    render(<Combobox aria-label="なまえ" options={options} />);
    fireEvent.click(input());
    fireEvent.keyDown(input(), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('非制御の defaultValue は候補に無くてもそのまま表示される', () => {
    render(<Combobox aria-label="なまえ" options={options} defaultValue="じぶん" />);
    expect(input()).toHaveValue('じぶん');
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState('herb');
      return <Combobox aria-label="なまえ" options={options} value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    expect(input()).toHaveValue('やくそう');
    fireEvent.change(input(), { target: { value: 'あいう' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(input()).toHaveValue('あいう');
  });
});
