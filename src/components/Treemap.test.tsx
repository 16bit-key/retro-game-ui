import { fireEvent, render, screen } from '@testing-library/react';
import { Treemap } from './Treemap';
import type { TreemapNode } from './Treemap';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const treemapCss = readCss('components/treemap.css');

const NA: TreemapNode = { id: 'a', label: 'もり', value: 50 };
const NB: TreemapNode = { id: 'b', label: 'むら', value: 30 };
const NC: TreemapNode = { id: 'c', label: 'はたけ', value: 20 };
const nodes: TreemapNode[] = [NA, NB, NC];

const nested: TreemapNode[] = [
  {
    id: 'g',
    label: 'きた',
    children: [
      { id: 'g1', label: 'もり', value: 30 },
      { id: 'g2', label: '湖', value: 30 },
    ],
  },
  { id: 'h', label: 'むら', value: 60 },
];

const at = <T,>(list: T[], i: number): T => {
  const v = list[i];
  if (v === undefined) throw new Error('index out of range');
  return v;
};

const press = (key: string) => fireEvent.keyDown(document.activeElement as Element, { key });
const pct = (el: HTMLElement, key: 'left' | 'top' | 'width' | 'height') => parseFloat(el.style[key]);

describe('Treemap', () => {
  it('表示のみのときは list と listitem で描画し、値を表示する', () => {
    render(<Treemap aria-label="広さ" nodes={nodes} />);
    expect(screen.getByRole('list', { name: '広さ' })).toHaveClass('rgu-treemap');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('50')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('面積の合計が全体と一致し、面積比が値の比になる', () => {
    render(<Treemap nodes={nodes} aspectRatio={2} />);
    const areas = screen.getAllByRole('listitem').map((el) => pct(el, 'width') * pct(el, 'height'));
    const total = areas.reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(10000, 3);
    expect(at(areas, 0) / total).toBeCloseTo(0.5, 3);
    expect(at(areas, 1) / total).toBeCloseTo(0.3, 3);
    expect(at(areas, 2) / total).toBeCloseTo(0.2, 3);
  });

  it('縦横比を style に反映し、不正な値は既定に戻す', () => {
    const { rerender } = render(<Treemap aria-label="t" nodes={nodes} aspectRatio={3} />);
    expect(screen.getByLabelText('t').style.aspectRatio).toBe('3 / 1');
    rerender(<Treemap aria-label="t" nodes={nodes} aspectRatio={-1} />);
    expect(screen.getByLabelText('t').style.aspectRatio).toBe('2 / 1');
  });

  it('値が 0 以下・非数の葉は描画しない', () => {
    render(
      <Treemap
        nodes={[...nodes, { id: 'z', label: 'ゼロ', value: 0 }, { id: 'n', label: '負', value: -3 }, { id: 'x', label: '無' }]}
      />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('表示専用で入れ子のとき、節は listitem で、その中に入れ子の list を置く（ARIA 構造が正しい）', () => {
    render(<Treemap aria-label="広さ" nodes={nested} />);
    const root = screen.getByRole('list', { name: '広さ' });
    // All direct children of the list are listitems
    Array.from(root.children).forEach((child) => expect(child).toHaveAttribute('role', 'listitem'));
    expect(screen.queryByRole('group')).toBeNull();
    const north = screen.getByText('きた').closest('[role="listitem"]') as HTMLElement;
    const inner = north.querySelector('[role="list"]') as HTMLElement;
    expect(inner).not.toBeNull();
    expect(Array.from(inner.children)).toHaveLength(2);
    Array.from(inner.children).forEach((child) => expect(child).toHaveAttribute('role', 'listitem'));
    expect(screen.getAllByRole('list')).toHaveLength(2);
  });

  it('tone 未指定のノードは何件あっても normal（色調を自動で割り当てない）', () => {
    const many: TreemapNode[] = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id, label: id, value: 50 - i * 5 }));
    render(<Treemap nodes={many} />);
    const tiles = screen.getAllByRole('listitem');
    expect(tiles).toHaveLength(5);
    tiles.forEach((t) => {
      expect(t).toHaveClass('rgu-treemap__tile--normal');
      expect(t.className).not.toMatch(/--(success|warning|danger)/);
    });
  });

  it('tone は明示指定と親からの継承だけで決まる', () => {
    render(
      <Treemap
        nodes={[
          {
            id: 'g',
            label: 'きた',
            tone: 'warning',
            children: [
              { id: 'g1', label: 'もり', value: 30 },
              { id: 'g2', label: '湖', value: 20, tone: 'danger' },
            ],
          },
          { id: 'h', label: 'むら', value: 10 },
          { id: 'i', label: 'まち', value: 5, tone: 'success' },
        ]}
      />,
    );
    const tile = (text: string) => screen.getByText(text).closest('.rgu-treemap__tile') as HTMLElement;
    expect(tile('もり')).toHaveClass('rgu-treemap__tile--warning');
    expect(tile('湖')).toHaveClass('rgu-treemap__tile--danger');
    expect(tile('むら')).toHaveClass('rgu-treemap__tile--normal');
    expect(tile('まち')).toHaveClass('rgu-treemap__tile--success');
  });

  it('子を持つ節は group になり、子の合計で面積が決まる', () => {
    render(<Treemap onValueChange={() => {}} nodes={nested} />);
    const group = screen.getByRole('group', { name: 'きた' });
    expect(group).toHaveClass('rgu-treemap__group');
    expect(group).toContainElement(screen.getByText('もり'));
    const village = screen.getByText('むら').closest('.rgu-treemap__tile') as HTMLElement;
    expect(pct(group, 'width') * pct(group, 'height')).toBeCloseTo(pct(village, 'width') * pct(village, 'height'), 3);
  });

  it('非制御：クリックで選択し、もう一度で解除する', () => {
    const onValueChange = vi.fn();
    render(<Treemap nodes={nodes} onValueChange={onValueChange} />);
    const forest = screen.getByRole('button', { name: /もり/ });
    expect(forest).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(forest);
    expect(forest).toHaveAttribute('aria-pressed', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    fireEvent.click(forest);
    expect(forest).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('defaultValue で初期選択できる', () => {
    render(<Treemap nodes={nodes} onValueChange={() => {}} defaultValue="b" />);
    expect(screen.getByRole('button', { name: /むら/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御：value が選択を決め、通知だけ行う', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Treemap nodes={nodes} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: /むら/ }));
    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('button', { name: /むら/ })).toHaveAttribute('aria-pressed', 'false');
    rerender(<Treemap nodes={nodes} value="b" onValueChange={onValueChange} />);
    expect(screen.getByRole('button', { name: /むら/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('矢印キー・Home・End で葉の間を移る（ロービング tabindex）', () => {
    render(<Treemap nodes={nodes} onValueChange={() => {}} />);
    const list = screen.getAllByRole('button');
    const [a, b, c] = [at(list, 0), at(list, 1), at(list, 2)];
    expect(a).toHaveAttribute('tabindex', '0');
    expect(b).toHaveAttribute('tabindex', '-1');
    a.focus();
    press('ArrowRight');
    expect(b).toHaveFocus();
    press('End');
    expect(c).toHaveFocus();
    press('ArrowDown');
    expect(a).toHaveFocus();
    press('ArrowLeft');
    expect(c).toHaveFocus();
    press('Home');
    expect(a).toHaveFocus();
  });

  it('入力が昇順でも、移動順・最初の tabindex・Home/End は視覚順（DOM 順）に従う', () => {
    const small: TreemapNode = { id: 's', label: 'しょう', value: 10 };
    const mid: TreemapNode = { id: 'm', label: 'ちゅう', value: 30 };
    const large: TreemapNode = { id: 'l', label: 'だい', value: 90 };
    render(<Treemap nodes={[small, mid, large]} onValueChange={() => {}} />);
    const buttons = screen.getAllByRole('button');
    // DOM order is descending by value (l → m → s)
    expect(buttons.map((b) => b.dataset.nodeId)).toEqual(['l', 'm', 's']);
    // The first one reached by Tab is the first in the DOM
    expect(at(buttons, 0)).toHaveAttribute('tabindex', '0');
    expect(at(buttons, 1)).toHaveAttribute('tabindex', '-1');
    expect(at(buttons, 2)).toHaveAttribute('tabindex', '-1');
    at(buttons, 0).focus();
    press('ArrowRight');
    expect(at(buttons, 1)).toHaveFocus();
    press('ArrowRight');
    expect(at(buttons, 2)).toHaveFocus();
    press('Home');
    expect(at(buttons, 0)).toHaveFocus();
    press('End');
    expect(at(buttons, 2)).toHaveFocus();
  });

  it('入れ子でも葉の移動順は視覚順（節の中も降順）になる', () => {
    render(
      <Treemap
        onValueChange={() => {}}
        nodes={[
          { id: 'x', label: 'x', value: 5 },
          {
            id: 'g',
            label: 'g',
            children: [
              { id: 'g1', label: 'g1', value: 10 },
              { id: 'g2', label: 'g2', value: 40 },
            ],
          },
        ]}
      />,
    );
    const ids = screen.getAllByRole('button').map((b) => b.dataset.nodeId);
    expect(ids).toEqual(['g2', 'g1', 'x']);
    (screen.getAllByRole('button')[0] as HTMLElement).focus();
    press('ArrowRight');
    expect(document.activeElement).toHaveAttribute('data-node-id', 'g1');
    press('ArrowRight');
    expect(document.activeElement).toHaveAttribute('data-node-id', 'x');
  });

  it('無効な葉は押せず、矢印移動でも飛ばす。全体 disabled では何も通知しない', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Treemap nodes={[NA, { ...NB, disabled: true }, NC]} onValueChange={onValueChange} />,
    );
    const buttons = screen.getAllByRole('button');
    expect(at(buttons, 1)).toBeDisabled();
    at(buttons, 0).focus();
    press('ArrowRight');
    expect(at(buttons, 2)).toHaveFocus();
    rerender(<Treemap nodes={nodes} onValueChange={onValueChange} disabled />);
    const all = screen.getAllByRole('button');
    all.forEach((b) => expect(b).toBeDisabled());
    fireEvent.click(at(all, 0));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('group')).toHaveAttribute('aria-disabled', 'true');
  });

  it('className と任意の属性を渡せる', () => {
    render(<Treemap nodes={nodes} className="extra" data-testid="tm" />);
    expect(screen.getByTestId('tm')).toHaveClass('rgu-treemap', 'extra');
  });

  it('テーマの値で着替わる（選択時は記号と太枠の様式）', () => {
    injectCss(classic16 + treemapCss);
    render(
      <ThemeProvider theme="classic-16">
        <Treemap nodes={nodes} onValueChange={() => {}} defaultValue="a" />
      </ThemeProvider>,
    );
    const list = screen.getAllByRole('button');
    const [a, b] = [at(list, 0), at(list, 1)];
    expect(a).toHaveClass('rgu-treemap__tile--selected');
    expect(resolveToken(b, '--rgu-color-success')).toBe('#43b04c');
    expect(treemapCss).toContain('var(--rgu-cursor-content)');
  });
});
