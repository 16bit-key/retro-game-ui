import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { TreeSelect } from './TreeSelect';
import type { TreeSelectNode } from './TreeSelect';

const nodes: TreeSelectNode[] = [
  {
    value: 'weapon',
    label: 'ぶき',
    children: [
      { value: 'sword', label: 'つるぎ' },
      { value: 'bow', label: 'ゆみ', children: [{ value: 'longbow', label: 'ながゆみ' }] },
    ],
  },
  { value: 'armor', label: 'ぼうぐ', disabled: true },
  { value: 'tool', label: 'どうぐ', children: [{ value: 'rope', label: 'ロープ' }] },
  { value: 'key', label: 'かぎ' },
];

const trigger = () => screen.getByRole('combobox');
const item = (name: string) => within(screen.getByRole('tree')).getByText(name).closest('[role="treeitem"]') as HTMLElement;

describe('TreeSelect', () => {
  it('rgu-treeselect のクラスで、ラベルがトリガーに結ばれ、閉じた状態で始まる', () => {
    const { container } = render(<TreeSelect label="そうび" nodes={nodes} />);
    expect(container.firstElementChild).toHaveClass('rgu-picker', 'rgu-treeselect');
    expect(screen.getByLabelText('そうび')).toBe(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('tree')).toBeNull();
    expect(trigger()).toHaveTextContent('選んでください');
  });

  it('開くと tree が出て、枝は閉じたまま。aria-expanded は枝にだけ付く', () => {
    render(<TreeSelect aria-label="そうび" nodes={nodes} />);
    fireEvent.click(trigger());
    expect(screen.getByRole('tree')).toBeInTheDocument();
    expect(item('ぶき')).toHaveAttribute('aria-expanded', 'false');
    expect(item('かぎ')).not.toHaveAttribute('aria-expanded');
    expect(screen.queryByText('つるぎ')).toBeNull();
  });

  it('キーボード: 右で展開、右でもう一度で子へ、左で親へ戻り、左で折りたたむ', () => {
    render(<TreeSelect aria-label="そうび" nodes={nodes} />);
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(item('ぶき')).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'ArrowRight' });
    expect(item('ぶき')).toHaveAttribute('aria-expanded', 'true');
    expect(item('つるぎ')).toHaveAttribute('aria-level', '2');
    fireEvent.keyDown(trigger(), { key: 'ArrowRight' });
    expect(item('つるぎ')).toHaveAttribute('data-active');
    expect(trigger()).toHaveAttribute('aria-activedescendant', item('つるぎ').id);
    fireEvent.keyDown(trigger(), { key: 'ArrowLeft' });
    expect(item('ぶき')).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'ArrowLeft' });
    expect(item('ぶき')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('つるぎ')).toBeNull();
  });

  it('キーボード: 上下で見えている行を移動し、無効は飛ばし、端で止まる。Home／End も使える', () => {
    render(<TreeSelect aria-label="そうび" nodes={nodes} />);
    fireEvent.keyDown(trigger(), { key: 'Enter' });
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    // Skip ぼうぐ ("armor", disabled) and go to どうぐ ("tool")
    expect(item('どうぐ')).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'End' });
    expect(item('かぎ')).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(item('かぎ')).toHaveAttribute('data-active');
    fireEvent.keyDown(trigger(), { key: 'Home' });
    expect(item('ぶき')).toHaveAttribute('data-active');
  });

  it('単一選択: Enter で確定して閉じ、表示に反映される。枝も選べる', () => {
    const onValueChange = vi.fn();
    render(<TreeSelect aria-label="そうび" nodes={nodes} onValueChange={onValueChange} />);
    fireEvent.keyDown(trigger(), { key: 'Enter' });
    fireEvent.keyDown(trigger(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('weapon');
    expect(screen.queryByRole('tree')).toBeNull();
    expect(trigger()).toHaveTextContent('ぶき');
  });

  it('クリックで確定。開閉の目印のクリックは展開だけで確定しない', () => {
    const onValueChange = vi.fn();
    const { container } = render(<TreeSelect aria-label="そうび" nodes={nodes} onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    fireEvent.click(container.querySelector('.rgu-treeselect__toggle')!);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(item('ぶき')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByText('つるぎ'));
    expect(onValueChange).toHaveBeenCalledWith('sword');
    expect(trigger()).toHaveTextContent('つるぎ');
  });

  it('無効な項目は選べない', () => {
    const onValueChange = vi.fn();
    render(<TreeSelect aria-label="そうび" nodes={nodes} onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    expect(item('ぼうぐ')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByText('ぼうぐ'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('tree')).toBeInTheDocument();
  });

  it('複数選択: 閉じずに続けて選べ、選び直すと外れ、表示は並べる', () => {
    const onValueChange = vi.fn();
    render(<TreeSelect multiple aria-label="そうび" nodes={nodes} defaultExpanded={['weapon']} onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    expect(screen.getByRole('tree')).toHaveAttribute('aria-multiselectable', 'true');
    fireEvent.click(screen.getByText('つるぎ'));
    fireEvent.click(screen.getByText('かぎ'));
    expect(onValueChange).toHaveBeenLastCalledWith(['sword', 'key']);
    expect(screen.getByRole('tree')).toBeInTheDocument();
    expect(trigger()).toHaveTextContent('つるぎ、かぎ');
    fireEvent.click(screen.getByText('つるぎ'));
    expect(onValueChange).toHaveBeenLastCalledWith(['key']);
  });

  it('非制御: defaultValue の祖先は開いた状態で始まり、選択中が aria-selected になる', () => {
    render(<TreeSelect aria-label="そうび" nodes={nodes} defaultValue="longbow" />);
    expect(trigger()).toHaveTextContent('ながゆみ');
    fireEvent.click(trigger());
    expect(item('ぶき')).toHaveAttribute('aria-expanded', 'true');
    expect(item('ゆみ')).toHaveAttribute('aria-expanded', 'true');
    expect(item('ながゆみ')).toHaveAttribute('aria-selected', 'true');
    expect(trigger()).toHaveAttribute('aria-activedescendant', item('ながゆみ').id);
  });

  it('制御: value が表示を決め、親が変えるまで変わらない', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<TreeSelect aria-label="そうび" nodes={nodes} value="key" onValueChange={onValueChange} />);
    fireEvent.click(trigger());
    fireEvent.click(screen.getByText('どうぐ'));
    expect(onValueChange).toHaveBeenCalledWith('tool');
    expect(trigger()).toHaveTextContent('かぎ');
    rerender(<TreeSelect aria-label="そうび" nodes={nodes} value="tool" onValueChange={onValueChange} />);
    expect(trigger()).toHaveTextContent('どうぐ');
  });

  it('制御（親が状態を持つ複数選択）でも続けて選べる', () => {
    function Host() {
      const [v, setV] = useState<string[]>([]);
      return <TreeSelect multiple aria-label="そうび" nodes={nodes} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(trigger());
    fireEvent.click(screen.getByText('かぎ'));
    fireEvent.click(screen.getByText('どうぐ'));
    expect(trigger()).toHaveTextContent('かぎ、どうぐ');
  });

  it('Escape とフォーカス外しで閉じ、disabled のときは開かない', () => {
    const { rerender } = render(<TreeSelect aria-label="そうび" nodes={nodes} />);
    fireEvent.click(trigger());
    fireEvent.keyDown(trigger(), { key: 'Escape' });
    expect(screen.queryByRole('tree')).toBeNull();
    fireEvent.click(trigger());
    fireEvent.blur(trigger(), { relatedTarget: document.body });
    expect(screen.queryByRole('tree')).toBeNull();
    rerender(<TreeSelect aria-label="そうび" nodes={nodes} disabled />);
    fireEvent.click(trigger());
    expect(screen.queryByRole('tree')).toBeNull();
  });
});
