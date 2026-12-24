import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { SankeyChart, layoutSankey } from './SankeyChart';
import type { SankeyLink, SankeyNode } from './SankeyChart';

const nodes: SankeyNode[] = [
  { id: 'a', label: 'ぶき' },
  { id: 'b', label: 'ぼうぐ' },
  { id: 'c', label: 'まち' },
  { id: 'd', label: 'どうくつ' },
];
const links: SankeyLink[] = [
  { source: 'a', target: 'c', value: 6 },
  { source: 'a', target: 'd', value: 4 },
  { source: 'b', target: 'c', value: 3, tone: 'warning' },
];

describe('layoutSankey', () => {
  it('流れの向きで列に振り分ける', () => {
    const r = layoutSankey(nodes, links, 400, 200, 10, 10);
    const layer = (id: string) => r.nodes.find((n) => n.id === id)!.layer;
    expect(layer('a')).toBe(0);
    expect(layer('c')).toBe(1);
    expect(layer('d')).toBe(1);
  });

  it('ノードの高さは流量に比例し、リンクの太さは同じ倍率になる', () => {
    const r = layoutSankey(nodes, links, 400, 200, 10, 10);
    const a = r.nodes.find((n) => n.id === 'a')!;
    const ac = r.links.find((l) => l.target.id === 'c' && l.source.id === 'a')!;
    expect(a.h).toBeCloseTo(ac.thickness / 0.6, 5);
  });

  it('不正なリンク（未知のノード・自己接続・0 以下）は捨てる', () => {
    const r = layoutSankey(
      nodes,
      [...links, { source: 'a', target: 'zz', value: 1 }, { source: 'a', target: 'a', value: 1 }, { source: 'a', target: 'b', value: 0 }],
      400,
      200,
      10,
      10,
    );
    expect(r.links).toHaveLength(3);
  });

  it('循環があっても止まる', () => {
    const r = layoutSankey(
      [{ id: 'x' }, { id: 'y' }],
      [
        { source: 'x', target: 'y', value: 1 },
        { source: 'y', target: 'x', value: 1 },
      ],
      100,
      100,
      10,
      10,
    );
    expect(r.nodes).toHaveLength(2);
  });

  it('ノードが空でも壊れない', () => {
    expect(layoutSankey([], [], 100, 100, 10, 10)).toEqual({ nodes: [], links: [] });
  });
});

describe('SankeyChart', () => {
  it('ノードとリンクを描画し、リンクにはタイトルが付く', () => {
    const { container } = render(<SankeyChart nodes={nodes} links={links} aria-label="にもつの流れ" />);
    expect(screen.getByRole('group', { name: 'にもつの流れ' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(4);
    expect(container.querySelectorAll('.rgu-sankey__link')).toHaveLength(3);
    expect(screen.getByText('ぶき → まち: 6')).toBeInTheDocument();
    expect(container.querySelector('.rgu-sankey__link--warning')).not.toBeNull();
  });

  it('非制御: クリックで選択し、接続しないリンクが減光する。もう一度で解除', () => {
    const { container } = render(<SankeyChart nodes={nodes} links={links} />);
    const b = screen.getByRole('button', { name: 'ぼうぐ: 3' });
    fireEvent.click(b);
    expect(b).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('.rgu-sankey__link--active')).toHaveLength(1);
    expect(container.querySelectorAll('.rgu-sankey__link--dim')).toHaveLength(2);
    fireEvent.click(b);
    expect(b).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelectorAll('.rgu-sankey__link--dim')).toHaveLength(0);
  });

  it('defaultSelected の初期選択', () => {
    render(<SankeyChart nodes={nodes} links={links} defaultSelected="a" />);
    expect(screen.getByRole('button', { name: 'ぶき: 10' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('キーボード: Enter と Space で選択する', () => {
    const onSelectedChange = vi.fn();
    render(<SankeyChart nodes={nodes} links={links} onSelectedChange={onSelectedChange} />);
    const a = screen.getByRole('button', { name: 'ぶき: 10' });
    fireEvent.keyDown(a, { key: 'Enter' });
    expect(onSelectedChange).toHaveBeenLastCalledWith('a');
    fireEvent.keyDown(a, { key: ' ' });
    expect(onSelectedChange).toHaveBeenLastCalledWith(null);
  });

  it('制御: selected が表示を決め、通知だけ行う', () => {
    const onSelectedChange = vi.fn();
    render(<SankeyChart nodes={nodes} links={links} selected="c" onSelectedChange={onSelectedChange} />);
    expect(screen.getByRole('button', { name: 'まち: 9' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'どうくつ: 4' }));
    expect(onSelectedChange).toHaveBeenCalledWith('d');
    expect(screen.getByRole('button', { name: 'まち: 9' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御（親の状態と連動）', () => {
    function Host() {
      const [s, setS] = useState<string | null>(null);
      return <SankeyChart nodes={nodes} links={links} selected={s} onSelectedChange={setS} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: 'まち: 9' }));
    expect(screen.getByRole('button', { name: 'まち: 9' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('disabled: 選択できず、フォーカスも外れる', () => {
    const onSelectedChange = vi.fn();
    render(<SankeyChart nodes={nodes} links={links} disabled onSelectedChange={onSelectedChange} />);
    const a = screen.getByRole('button', { name: 'ぶき: 10' });
    expect(a).toHaveAttribute('tabindex', '-1');
    expect(a).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(a);
    fireEvent.keyDown(a, { key: 'Enter' });
    expect(onSelectedChange).not.toHaveBeenCalled();
  });

  it('className と追加の属性を受け取る', () => {
    render(<SankeyChart nodes={nodes} links={links} className="x" data-testid="s" />);
    expect(screen.getByTestId('s')).toHaveClass('rgu-sankey', 'x');
  });
});
