import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Treeview } from './Treeview';
import type { TreeviewNode } from './Treeview';

const nodes: TreeviewNode[] = [
  {
    value: 'items',
    label: 'どうぐ',
    children: [
      { value: 'potion', label: 'くすり' },
      { value: 'key', label: 'かぎ', disabled: true },
      { value: 'map', label: 'ちず' },
    ],
  },
  { value: 'magic', label: 'まほう', children: [{ value: 'fire', label: 'ほのお' }] },
  { value: 'save', label: 'セーブ' },
];

const item = (name: string) => screen.getByRole('treeitem', { name });
const tree = () => screen.getByRole('tree');

describe('Treeview', () => {
  it('tree として根の項目だけを描画する（枝は閉じている）', () => {
    render(<Treeview nodes={nodes} aria-label="メニュー" />);
    expect(screen.getByRole('tree', { name: 'メニュー' })).toHaveClass('rgu-treeview');
    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
    expect(item('どうぐ')).toHaveAttribute('aria-expanded', 'false');
    expect(item('セーブ')).not.toHaveAttribute('aria-expanded');
    expect(item('どうぐ')).toHaveAttribute('aria-level', '1');
  });

  it('defaultExpanded の枝は開いて始まり、子は group に入る', () => {
    render(<Treeview nodes={nodes} defaultExpanded={['items']} />);
    expect(item('どうぐ')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('group')).toBeInTheDocument();
    expect(item('くすり')).toHaveAttribute('aria-level', '2');
  });

  it('矢印キー: 上下で移動し、無効な項目は飛ばす', () => {
    render(<Treeview nodes={nodes} defaultExpanded={['items']} />);
    item('どうぐ').focus();
    fireEvent.keyDown(item('どうぐ'), { key: 'ArrowDown' });
    expect(item('くすり')).toHaveFocus();
    fireEvent.keyDown(item('くすり'), { key: 'ArrowDown' });
    expect(item('ちず')).toHaveFocus();
    fireEvent.keyDown(item('ちず'), { key: 'ArrowUp' });
    expect(item('くすり')).toHaveFocus();
  });

  it('Home / End で先頭・末尾へ移る', () => {
    render(<Treeview nodes={nodes} />);
    item('どうぐ').focus();
    fireEvent.keyDown(item('どうぐ'), { key: 'End' });
    expect(item('セーブ')).toHaveFocus();
    fireEvent.keyDown(item('セーブ'), { key: 'Home' });
    expect(item('どうぐ')).toHaveFocus();
  });

  it('→ で閉じた枝を開き、開いた枝では最初の子へ移る', () => {
    render(<Treeview nodes={nodes} />);
    item('どうぐ').focus();
    fireEvent.keyDown(item('どうぐ'), { key: 'ArrowRight' });
    expect(item('どうぐ')).toHaveAttribute('aria-expanded', 'true');
    expect(item('どうぐ')).toHaveFocus();
    fireEvent.keyDown(item('どうぐ'), { key: 'ArrowRight' });
    expect(item('くすり')).toHaveFocus();
  });

  it('← で開いた枝を閉じ、子や閉じた枝では親へ戻る', () => {
    render(<Treeview nodes={nodes} defaultExpanded={['items']} />);
    item('くすり').focus();
    fireEvent.keyDown(item('くすり'), { key: 'ArrowLeft' });
    expect(item('どうぐ')).toHaveFocus();
    fireEvent.keyDown(item('どうぐ'), { key: 'ArrowLeft' });
    expect(item('どうぐ')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('treeitem', { name: 'くすり' })).toBeNull();
  });

  it('Enter / Space で 1 つだけ選ぶ', () => {
    render(<Treeview nodes={nodes} />);
    item('セーブ').focus();
    fireEvent.keyDown(item('セーブ'), { key: 'Enter' });
    expect(item('セーブ')).toHaveAttribute('aria-selected', 'true');
    item('まほう').focus();
    fireEvent.keyDown(item('まほう'), { key: ' ' });
    expect(item('まほう')).toHaveAttribute('aria-selected', 'true');
    expect(item('セーブ')).toHaveAttribute('aria-selected', 'false');
  });

  it('クリックで選び、無効な項目は選べない', () => {
    const onValueChange = vi.fn();
    render(<Treeview nodes={nodes} defaultExpanded={['items']} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByText('くすり'));
    expect(onValueChange).toHaveBeenCalledWith('potion');
    expect(item('くすり')).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByText('かぎ'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(item('かぎ')).toHaveAttribute('aria-disabled', 'true');
  });

  it('開閉の目印のクリックで開閉し、選択は変えない', () => {
    const onValueChange = vi.fn();
    const onExpandedChange = vi.fn();
    const { container } = render(
      <Treeview nodes={nodes} onValueChange={onValueChange} onExpandedChange={onExpandedChange} />,
    );
    fireEvent.click(container.querySelector('.rgu-treeview__toggle')!);
    expect(onExpandedChange).toHaveBeenCalledWith(['items']);
    expect(item('どうぐ')).toHaveAttribute('aria-expanded', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Tab の止まり先は 1 か所（選択中、無ければ先頭）', () => {
    const { rerender } = render(<Treeview nodes={nodes} />);
    expect(screen.getAllByRole('treeitem').filter((el) => el.tabIndex === 0)).toHaveLength(1);
    expect(item('どうぐ')).toHaveAttribute('tabindex', '0');
    rerender(<Treeview nodes={nodes} defaultValue="save" key="b" />);
    expect(item('セーブ')).toHaveAttribute('tabindex', '0');
    expect(item('どうぐ')).toHaveAttribute('tabindex', '-1');
  });

  it('制御: 利用側が更新するまで選択は変わらない', () => {
    const onValueChange = vi.fn();
    render(<Treeview nodes={nodes} value="save" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByText('まほう'));
    expect(onValueChange).toHaveBeenCalledWith('magic');
    expect(item('セーブ')).toHaveAttribute('aria-selected', 'true');
    expect(item('まほう')).toHaveAttribute('aria-selected', 'false');
  });

  it('制御: expanded を利用側が持つ', () => {
    function Host() {
      const [open, setOpen] = useState<string[]>([]);
      return <Treeview nodes={nodes} expanded={open} onExpandedChange={setOpen} />;
    }
    render(<Host />);
    item('まほう').focus();
    fireEvent.keyDown(item('まほう'), { key: 'ArrowRight' });
    expect(item('ほのお')).toBeInTheDocument();
    expect(tree()).toBeInTheDocument();
  });

  it('制御（expanded 固定）: 利用側が更新しなければ開かない', () => {
    render(<Treeview nodes={nodes} expanded={[]} />);
    item('まほう').focus();
    fireEvent.keyDown(item('まほう'), { key: 'ArrowRight' });
    expect(item('まほう')).toHaveAttribute('aria-expanded', 'false');
  });
});
