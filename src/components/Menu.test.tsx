import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Menu } from './Menu';
import type { MenuItem } from './Menu';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const menuCss = readCss('components/menu.css');

const items: MenuItem[] = [
  { value: 'a', label: 'たたかう' },
  { value: 'b', label: 'まほう', disabled: true },
  { value: 'c', label: 'どうぐ' },
  { value: 'd', label: 'にげる' },
];

const selected = () => screen.getAllByRole('option').filter((el) => el.getAttribute('aria-selected') === 'true');

describe('Menu', () => {
  it('listbox と option を描画し、無効項目に aria-disabled が付く', () => {
    render(<Menu items={items} defaultValue="a" />);
    expect(screen.getByRole('listbox')).toHaveClass('rgu-menu');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(options[1]).toHaveAttribute('aria-disabled', 'true');
    expect(options[2]).not.toHaveAttribute('aria-disabled');
  });

  it('非制御: defaultValue で初期選択され、矢印キーで移動し onValueChange が呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<Menu items={items} defaultValue="a" onValueChange={onValueChange} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    // Skip disabled item b and go to c
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    expect(selected()[0]).toHaveTextContent('どうぐ');
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    expect(selected()[0]).toHaveTextContent('たたかう');
  });

  it('端ではループせず止まる（onValueChange も呼ばれない）', () => {
    const onValueChange = vi.fn();
    render(<Menu items={items} defaultValue="d" onValueChange={onValueChange} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(selected()[0]).toHaveTextContent('にげる');
  });

  it('Enter／Space で onSelect が呼ばれる', () => {
    const onSelect = vi.fn();
    render(<Menu items={items} defaultValue="c" onSelect={onSelect} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'Enter' });
    fireEvent.keyDown(list, { key: ' ' });
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(onSelect).toHaveBeenCalledWith('c');
  });

  it('クリックで選択し onValueChange と onSelect の両方が呼ばれる', () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    render(<Menu items={items} onValueChange={onValueChange} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('にげる'));
    expect(onValueChange).toHaveBeenCalledWith('d');
    expect(onSelect).toHaveBeenCalledWith('d');
    expect(selected()[0]).toHaveTextContent('にげる');
  });

  it('無効項目はクリックしても選択できない', () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    render(<Menu items={items} defaultValue="a" onValueChange={onValueChange} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('まほう'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
    expect(selected()[0]).toHaveTextContent('たたかう');
  });

  it('制御: value に従い、操作しても利用側が更新するまで選択は変わらない', () => {
    const onValueChange = vi.fn();
    render(<Menu items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(selected()[0]).toHaveTextContent('たたかう');
  });

  it('制御: 利用側の状態更新で選択が移る', () => {
    function Host() {
      const [v, setV] = useState('a');
      return <Menu items={items} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(selected()[0]).toHaveTextContent('どうぐ');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + menuCss);
    render(
      <ThemeProvider>
        <Menu items={items} defaultValue="a" />
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('listbox'), '--rgu-cursor-color')).toBe('#d9a441');
  });
});
