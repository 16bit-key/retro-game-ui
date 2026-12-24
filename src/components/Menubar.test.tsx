import { fireEvent, render, screen } from '@testing-library/react';
import { Menubar } from './Menubar';

const items = [
  {
    value: 'file',
    label: 'ファイル',
    items: [
      { value: 'new', label: 'あたらしく' },
      { value: 'save', label: 'ほぞん', disabled: true },
      { value: 'quit', label: 'おわる' },
    ],
  },
  { value: 'edit', label: 'へんしゅう', items: [{ value: 'undo', label: 'もとにもどす' }] },
  { value: 'view', label: 'ひょうじ', disabled: true, items: [{ value: 'zoom', label: 'ズーム' }] },
];

const header = (name: string) => screen.getByRole('menuitem', { name });

describe('Menubar', () => {
  it('menubar と見出しを描画し、閉じている間は popup が無い', () => {
    render(<Menubar items={items} aria-label="メニューバー" />);
    expect(screen.getByRole('menubar', { name: 'メニューバー' })).toHaveClass('rgu-menubar');
    expect(header('ファイル')).toHaveAttribute('aria-haspopup', 'menu');
    expect(header('ファイル')).toHaveAttribute('aria-expanded', 'false');
    expect(header('ひょうじ')).toBeDisabled();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('見出しのクリックで開閉し、popup は見出しで名付けられる', () => {
    render(<Menubar items={items} />);
    fireEvent.click(header('ファイル'), { detail: 1 });
    expect(screen.getByRole('menu', { name: 'ファイル' })).toBeInTheDocument();
    expect(header('ファイル')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(header('ファイル'), { detail: 1 });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('項目のクリックで onSelect(メニュー, 項目) が呼ばれて閉じる。無効項目は呼ばれない', () => {
    const onSelect = vi.fn();
    render(<Menubar items={items} onSelect={onSelect} />);
    fireEvent.click(header('ファイル'), { detail: 1 });
    fireEvent.click(screen.getByRole('menuitem', { name: 'ほぞん' }));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('menuitem', { name: 'おわる' }));
    expect(onSelect).toHaveBeenCalledWith('file', 'quit');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('キーボード: ↓で開いて先頭の有効項目へ、↓で無効項目を飛ばし、Enter で確定', () => {
    const onSelect = vi.fn();
    render(<Menubar items={items} onSelect={onSelect} />);
    fireEvent.keyDown(header('ファイル'), { key: 'ArrowDown' });
    const menu = screen.getByRole('menu');
    expect(screen.getByRole('menuitem', { name: 'あたらしく' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name: 'おわる' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith('file', 'quit');
  });

  it('Esc で閉じて見出しへフォーカスが戻る', () => {
    render(<Menubar items={items} />);
    fireEvent.keyDown(header('ファイル'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(header('ファイル')).toHaveFocus();
  });

  it('←→で見出しを移り（無効は飛ばし端で回る）、開いていれば隣のメニューを開く', () => {
    render(<Menubar items={items} />);
    fireEvent.keyDown(header('ファイル'), { key: 'ArrowRight' });
    expect(header('へんしゅう')).toHaveFocus();
    fireEvent.keyDown(header('へんしゅう'), { key: 'ArrowRight' });
    expect(header('ファイル')).toHaveFocus();
    fireEvent.keyDown(header('ファイル'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowRight' });
    expect(screen.getByRole('menu', { name: 'へんしゅう' })).toBeInTheDocument();
  });

  it('クリック外で閉じる', () => {
    render(<Menubar items={items} />);
    fireEvent.click(header('ファイル'), { detail: 1 });
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
