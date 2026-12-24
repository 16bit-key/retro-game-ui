import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Cascader } from './Cascader';
import type { CascaderOption } from './Cascader';

const options: CascaderOption[] = [
  {
    value: 'east',
    label: 'ひがし',
    children: [
      { value: 'forest', label: 'もり', children: [{ value: 'tower', label: 'とう' }, { value: 'cave', label: 'どうくつ' }] },
      { value: 'lake', label: 'みずうみ' },
    ],
  },
  { value: 'west', label: 'にし', children: [{ value: 'desert', label: 'さばく' }] },
  { value: 'north', label: 'きた', disabled: true, children: [{ value: 'snow', label: 'ゆき' }] },
  { value: 'home', label: 'むら' },
];

const trigger = () => screen.getByRole('combobox');

describe('Cascader', () => {
  it('rgu-cascader のクラスで、ラベルがトリガーに結ばれ、閉じた状態で始まる', () => {
    const { container } = render(<Cascader label="ばしょ" options={options} />);
    expect(container.firstElementChild).toHaveClass('rgu-picker', 'rgu-cascader');
    expect(screen.getByLabelText('ばしょ')).toBe(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger()).toHaveTextContent('選んでください');
  });

  it('開くと根の段だけが出て、枝をクリックすると次の段が開く', () => {
    render(<Cascader aria-label="ばしょ" options={options} />);
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('listbox')).toHaveLength(1);
    fireEvent.click(screen.getByRole('option', { name: 'ひがし' }));
    expect(screen.getAllByRole('listbox')).toHaveLength(2);
    expect(screen.getByRole('option', { name: 'もり' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'ひがし' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('ホバーでも次の段が開く', () => {
    render(<Cascader aria-label="ばしょ" options={options} />);
    fireEvent.click(trigger());
    fireEvent.mouseEnter(screen.getByRole('option', { name: 'にし' }));
    expect(screen.getByRole('option', { name: 'さばく' })).toBeInTheDocument();
    fireEvent.mouseEnter(screen.getByRole('option', { name: 'ひがし' }));
    expect(screen.queryByRole('option', { name: 'さばく' })).toBeNull();
    expect(screen.getByRole('option', { name: 'もり' })).toBeInTheDocument();
  });

  it('葉をクリックすると経路で確定し、閉じて経路を表示する', () => {
    const onValueChange = vi.fn();
    render(<Cascader aria-label="ばしょ" options={options} onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('option', { name: 'ひがし' }));
    fireEvent.click(screen.getByRole('option', { name: 'もり' }));
    fireEvent.click(screen.getByRole('option', { name: 'とう' }));
    expect(onValueChange).toHaveBeenCalledWith(['east', 'forest', 'tower']);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger()).toHaveTextContent('ひがし / もり / とう');
  });

  it('根の葉もそのまま確定できる。枝の途中では確定しない', () => {
    const onValueChange = vi.fn();
    render(<Cascader aria-label="ばしょ" options={options} onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('option', { name: 'にし' }));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('option', { name: 'むら' }));
    expect(onValueChange).toHaveBeenCalledWith(['home']);
  });

  it('無効な項目は強調も確定もされず、次の段も開かない', () => {
    const onValueChange = vi.fn();
    render(<Cascader aria-label="ばしょ" options={options} onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    const north = screen.getByRole('option', { name: 'きた' });
    expect(north).toHaveAttribute('aria-disabled', 'true');
    fireEvent.mouseEnter(north);
    fireEvent.click(north);
    expect(screen.queryByRole('option', { name: 'ゆき' })).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('キーボード: 矢印で段と項目を移動し、Enter で葉を確定する', () => {
    const onValueChange = vi.fn();
    render(<Cascader aria-label="ばしょ" options={options} onValueChange={onValueChange} />);
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    // The first enabled item is highlighted and aria-activedescendant points to it
    const east = screen.getByRole('option', { name: 'ひがし' });
    expect(east).toHaveAttribute('data-active');
    expect(trigger()).toHaveAttribute('aria-activedescendant', east.id);
    fireEvent.keyDown(trigger(), { key: 'ArrowRight' });
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'みずうみ' })).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'ArrowUp' });
    fireEvent.keyDown(trigger(), { key: 'ArrowRight' });
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    fireEvent.keyDown(trigger(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith(['east', 'forest', 'cave']);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('キーボード: 左で前の段へ戻り、無効項目は飛ばし、端で止まり、Escape で閉じる', () => {
    render(<Cascader aria-label="ばしょ" options={options} />);
    fireEvent.keyDown(trigger(), { key: 'Enter' });
    fireEvent.keyDown(trigger(), { key: 'ArrowRight' });
    fireEvent.keyDown(trigger(), { key: 'ArrowLeft' });
    expect(screen.getByRole('option', { name: 'ひがし' })).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    // Skip きた ("north", disabled) and go to むら ("home")
    expect(screen.getByRole('option', { name: 'むら' })).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'むら' })).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('Enter／Space は枝では次の段へ入る（確定しない）', () => {
    const onValueChange = vi.fn();
    render(<Cascader aria-label="ばしょ" options={options} onValueChange={onValueChange} />);
    fireEvent.keyDown(trigger(), { key: ' ' });
    fireEvent.keyDown(trigger(), { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'もり' })).toHaveAttribute('data-active');
  });

  it('非制御: defaultValue の経路を表示し、開くと選択中の経路が強調される', () => {
    render(<Cascader aria-label="ばしょ" options={options} defaultValue={['east', 'forest', 'cave']} />);
    expect(trigger()).toHaveTextContent('ひがし / もり / どうくつ');
    fireEvent.click(trigger());
    expect(screen.getByRole('option', { name: 'どうくつ' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'とう' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('option', { name: 'ひがし' })).toHaveAttribute('aria-selected', 'true');
  });

  it('制御: value が表示を決め、確定しても親が変えるまで変わらない', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Cascader aria-label="ばしょ" options={options} value={['home']} onValueChange={onValueChange} />);
    expect(trigger()).toHaveTextContent('むら');
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('option', { name: 'にし' }));
    fireEvent.click(screen.getByRole('option', { name: 'さばく' }));
    expect(onValueChange).toHaveBeenCalledWith(['west', 'desert']);
    expect(trigger()).toHaveTextContent('むら');
    rerender(<Cascader aria-label="ばしょ" options={options} value={['west', 'desert']} onValueChange={onValueChange} />);
    expect(trigger()).toHaveTextContent('にし / さばく');
  });

  it('制御（親が状態を持つ）でも続けて選べる', () => {
    function Host() {
      const [v, setV] = useState<string[]>([]);
      return <Cascader aria-label="ばしょ" options={options} value={v} onValueChange={setV} separator=" > " />;
    }
    render(<Host />);
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('option', { name: 'にし' }));
    fireEvent.click(screen.getByRole('option', { name: 'さばく' }));
    expect(trigger()).toHaveTextContent('にし > さばく');
  });

  it('フォーカスが外へ出ると閉じる', () => {
    render(
      <>
        <Cascader aria-label="ばしょ" options={options} />
        <button type="button">ほか</button>
      </>,
    );
    fireEvent.click(trigger());
    fireEvent.blur(trigger(), { relatedTarget: screen.getByRole('button', { name: 'ほか' }) });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('disabled のときは開かない', () => {
    render(<Cascader aria-label="ばしょ" options={options} disabled />);
    expect(trigger()).toBeDisabled();
    fireEvent.click(trigger());
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
