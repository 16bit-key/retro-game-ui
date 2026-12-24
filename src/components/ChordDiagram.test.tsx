import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ChordDiagram } from './ChordDiagram';
import { readCss } from '../test/readCss';

const links = [
  { source: 'a', target: 'b', value: 3 },
  { source: 'b', target: 'c', value: 2 },
  { source: 'c', target: 'a', value: 1 },
];
const nodes = [
  { id: 'a', label: 'まち' },
  { id: 'b', label: 'もり' },
  { id: 'c', label: 'うみ' },
];

const arcs = (c: HTMLElement) => c.querySelectorAll('.rgu-chord__arc');
const ribbons = (c: HTMLElement) => c.querySelectorAll('.rgu-chord__ribbon');

describe('ChordDiagram', () => {
  it('ノードの数だけ弧、リンクの数だけリボンを描く', () => {
    const { container } = render(<ChordDiagram links={links} />);
    expect(container.firstElementChild).toHaveClass('rgu-chord');
    expect(arcs(container)).toHaveLength(3);
    expect(ribbons(container)).toHaveLength(3);
  });

  it('図そのものは支援技術から隠し、凡例にノード名と合計を出す', () => {
    const { container } = render(<ChordDiagram links={links} nodes={nodes} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('まち4');
    expect(items[1]).toHaveTextContent('もり5');
    expect(items[2]).toHaveTextContent('うみ3');
  });

  it('nodes を省略すると links に現れた順で id を表示名にする', () => {
    render(<ChordDiagram links={links} />);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['a4', 'b5', 'c3']);
  });

  it('弧の長さは合計に比例する（全周を埋める）', () => {
    const { container } = render(<ChordDiagram links={[{ source: 'a', target: 'b', value: 1 }]} />);
    // The two nodes have the same amount, so the arc paths have the same length (same radius and flags in the A command)
    const [x, y] = [...arcs(container)].map((p) => p.getAttribute('d')!);
    expect(x!.match(/A/g)).toHaveLength(2);
    expect(y!.match(/A/g)).toHaveLength(2);
  });

  it('自己ループ・正でない値・有限でない値は無視する', () => {
    const { container } = render(
      <ChordDiagram
        links={[
          { source: 'a', target: 'a', value: 5 },
          { source: 'a', target: 'b', value: 0 },
          { source: 'a', target: 'b', value: -1 },
          { source: 'a', target: 'b', value: Number.NaN },
          { source: 'a', target: 'b', value: 2 },
        ]}
      />,
    );
    expect(ribbons(container)).toHaveLength(1);
  });

  it('nodes に無い id を含むリンクは描かない。流れが無いノードは弧を持たず凡例には残る', () => {
    const { container } = render(
      <ChordDiagram
        nodes={[{ id: 'a' }, { id: 'b' }, { id: 'z' }]}
        links={[
          { source: 'a', target: 'b', value: 1 },
          { source: 'a', target: 'q', value: 1 },
        ]}
      />,
    );
    expect(ribbons(container)).toHaveLength(1);
    expect(arcs(container)).toHaveLength(2);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('空でも壊れない', () => {
    const { container } = render(<ChordDiagram links={[]} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(arcs(container)).toHaveLength(0);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('1 本のリンクでも NaN を含まない経路を作る', () => {
    const { container } = render(<ChordDiagram links={[{ source: 'a', target: 'b', value: 1 }]} />);
    for (const p of container.querySelectorAll('path')) expect(p.getAttribute('d')).not.toMatch(/NaN/);
  });

  it('ラベルがあれば group として公開する', () => {
    render(<ChordDiagram links={links} aria-label="ゆきき" />);
    expect(screen.getByRole('group', { name: 'ゆきき' })).toBeInTheDocument();
  });

  it('選択の props が無ければ凡例はボタンにならない', () => {
    render(<ChordDiagram links={links} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('非制御: ボタンで選択し、同じものをもう一度押すと解除。onValueChange が呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<ChordDiagram links={links} nodes={nodes} defaultValue="a" onValueChange={onValueChange} />);
    expect(screen.getByRole('button', { name: /まち/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /もり/ }));
    expect(screen.getByRole('button', { name: /もり/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /まち/ })).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith('b');
    fireEvent.click(screen.getByRole('button', { name: /もり/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole('button', { name: /もり/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('選択すると関わらないリボンと弧を薄くする', () => {
    const { container } = render(<ChordDiagram links={links} defaultValue="a" />);
    // Related to a are a→b and c→a. Only b→c is faded
    expect(container.querySelectorAll('.rgu-chord__ribbon--dim')).toHaveLength(1);
    expect(container.querySelectorAll('.rgu-chord__arc--dim')).toHaveLength(2);
    expect(container.querySelectorAll('.rgu-chord__arc--selected')).toHaveLength(1);
  });

  it('制御: value が選択を決め、操作は onValueChange で通知されるだけ', () => {
    const onValueChange = vi.fn();
    render(<ChordDiagram links={links} nodes={nodes} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: /うみ/ }));
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(screen.getByRole('button', { name: /まち/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /うみ/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御: 親の state と連動する。存在しない id は選択なし扱い', () => {
    function Host() {
      const [v, setV] = useState<string | null>('zzz');
      return <ChordDiagram links={links} value={v} onValueChange={setV} />;
    }
    const { container } = render(<Host />);
    expect(container.querySelectorAll('.rgu-chord__arc--dim')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: /b/ }));
    expect(screen.getByRole('button', { name: /b/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('弧のクリックでも選択できる', () => {
    const onValueChange = vi.fn();
    const { container } = render(<ChordDiagram links={links} onValueChange={onValueChange} />);
    fireEvent.click(arcs(container)[1]!);
    expect(onValueChange).toHaveBeenCalledWith('b');
  });

  it('disabled: ボタンが無効になり、弧のクリックも効かない', () => {
    const onValueChange = vi.fn();
    const { container } = render(<ChordDiagram links={links} defaultValue="a" onValueChange={onValueChange} disabled />);
    for (const b of screen.getAllByRole('button')) expect(b).toBeDisabled();
    fireEvent.click(arcs(container)[1]!);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(container.firstElementChild).toHaveClass('rgu-chord--disabled');
  });

  it('className と HTML 属性を受け取る', () => {
    const { container } = render(<ChordDiagram links={links} className="extra" data-x="1" />);
    expect(container.firstElementChild).toHaveClass('rgu-chord', 'extra');
    expect(container.firstElementChild).toHaveAttribute('data-x', '1');
  });

  it('CSS は凡例ボタンにフォーカス表示を持つ', () => {
    expect(readCss('components/chord-diagram.css')).toContain('.rgu-chord__button:focus-visible');
  });
});
