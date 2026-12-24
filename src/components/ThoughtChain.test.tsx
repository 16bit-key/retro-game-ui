import { fireEvent, render, screen } from '@testing-library/react';
import { ThoughtChain } from './ThoughtChain';
import type { ThoughtChainItem } from './ThoughtChain';

const items: ThoughtChainItem[] = [
  { key: 'a', title: '調べる', status: 'success', content: '地図を確認した' },
  { key: 'b', title: '考える', status: 'running', description: '候補を比べている', content: '案を3つ出した' },
  { key: 'c', title: '答える' },
  { key: 'd', title: '失敗した段', status: 'error' },
];

describe('ThoughtChain', () => {
  it('段を順序付きリストで描画し、状態を data-status と文言で示す', () => {
    render(<ThoughtChain items={items} aria-label="思考" />);
    expect(screen.getByRole('list', { name: '思考' })).toHaveClass('rgu-thought-chain');
    const rows = screen.getAllByRole('listitem');
    expect(rows.map((r) => r.getAttribute('data-status'))).toEqual(['success', 'running', 'pending', 'error']);
    expect(screen.getByText('完了')).toBeInTheDocument();
    expect(screen.getByText('実行中')).toBeInTheDocument();
    expect(screen.getByText('待機中')).toBeInTheDocument();
    expect(screen.getByText('失敗')).toBeInTheDocument();
    expect(screen.getByText('候補を比べている')).toBeInTheDocument();
  });

  it('実行中の段にだけ aria-current=step が付く', () => {
    render(<ThoughtChain items={items} />);
    const rows = screen.getAllByRole('listitem');
    expect(rows[1]).toHaveAttribute('aria-current', 'step');
    expect(rows[0]).not.toHaveAttribute('aria-current');
  });

  it('詳細を持つ段だけがボタンになり、既定では閉じている', () => {
    render(<ThoughtChain items={items} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('地図を確認した')).not.toBeVisible();
  });

  it('非制御: クリックで開閉し、aria-controls が詳細を指す', () => {
    render(<ThoughtChain items={items} />);
    const button = screen.getAllByRole('button')[0]!;
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('地図を確認した')).toBeVisible();
    expect(document.getElementById(button.getAttribute('aria-controls')!)).toHaveTextContent('地図を確認した');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('defaultExpandedKeys で初期展開できる', () => {
    render(<ThoughtChain items={items} defaultExpandedKeys={['b']} />);
    expect(screen.getByText('案を3つ出した')).toBeVisible();
    expect(screen.getByText('地図を確認した')).not.toBeVisible();
  });

  it('制御: expandedKeys が持ち主で、変更は onExpandedKeysChange で通知される', () => {
    const onChange = vi.fn();
    const { rerender } = render(<ThoughtChain items={items} expandedKeys={[]} onExpandedKeysChange={onChange} />);
    fireEvent.click(screen.getAllByRole('button')[1]!);
    expect(onChange).toHaveBeenCalledWith(['b']);
    expect(screen.getByText('案を3つ出した')).not.toBeVisible();
    rerender(<ThoughtChain items={items} expandedKeys={['b']} onExpandedKeysChange={onChange} />);
    expect(screen.getByText('案を3つ出した')).toBeVisible();
    fireEvent.click(screen.getAllByRole('button')[1]!);
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('className と属性を引き継ぐ', () => {
    render(<ThoughtChain items={[]} className="x" data-testid="t" />);
    expect(screen.getByTestId('t')).toHaveClass('rgu-thought-chain', 'x');
  });
});
