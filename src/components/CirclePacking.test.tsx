import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { CirclePacking } from './CirclePacking';
import type { CirclePackingItem } from './CirclePacking';
import { readCss } from '../test/readCss';

const circlePackingCss = readCss('components/circle-packing.css');

const FLAT: CirclePackingItem[] = [
  { id: 'a', label: 'ああ', value: 40 },
  { id: 'b', label: 'いい', value: 30 },
  { id: 'c', label: 'うう', value: 20 },
  { id: 'd', label: 'ええ', value: 10 },
];

const TREE: CirclePackingItem[] = [
  {
    id: 'g',
    label: 'グループ',
    children: [
      { id: 'g1', label: 'いち', value: 25 },
      { id: 'g2', label: 'に', value: 25 },
    ],
  },
  { id: 'solo', label: 'ひとり', value: 25 },
];

const circles = (c: HTMLElement) => Array.from(c.querySelectorAll('circle'));
const geom = (el: Element) => ({
  x: Number(el.getAttribute('cx')),
  y: Number(el.getAttribute('cy')),
  r: Number(el.getAttribute('r')),
});

describe('CirclePacking', () => {
  it('葉の数だけ円を描き、重ならず、枠（100 四方）に収まる', () => {
    const { container } = render(<CirclePacking items={FLAT} />);
    const cs = circles(container).map(geom);
    expect(cs).toHaveLength(4);
    for (const c of cs) {
      expect(c.x - c.r).toBeGreaterThanOrEqual(-1e-6);
      expect(c.x + c.r).toBeLessThanOrEqual(100 + 1e-6);
      expect(c.y - c.r).toBeGreaterThanOrEqual(-1e-6);
      expect(c.y + c.r).toBeLessThanOrEqual(100 + 1e-6);
    }
    for (let i = 0; i < cs.length; i++) {
      for (let j = i + 1; j < cs.length; j++) {
        const d = Math.hypot(cs[i]!.x - cs[j]!.x, cs[i]!.y - cs[j]!.y);
        expect(d).toBeGreaterThanOrEqual(cs[i]!.r + cs[j]!.r - 1e-6);
      }
    }
  });

  it('円の面積は値に比例する', () => {
    const { container } = render(<CirclePacking items={FLAT} />);
    const [a, b] = circles(container).map(geom);
    expect((a!.r / b!.r) ** 2).toBeCloseTo(40 / 30, 5);
  });

  it('子を持つ項目は囲みの円になり、子はその内側に収まる', () => {
    const { container } = render(<CirclePacking items={TREE} />);
    const group = container.querySelector('.rgu-circle-packing__node--group circle')!;
    const g = geom(group);
    const kids = Array.from(container.querySelectorAll('[data-depth="1"] circle')).map(geom);
    expect(kids).toHaveLength(2);
    for (const k of kids) {
      expect(Math.hypot(k.x - g.x, k.y - g.y) + k.r).toBeLessThanOrEqual(g.r + 1e-6);
    }
  });

  it('値が無い・0 以下・有限でない葉は描かない。有効な葉の無い群も描かない', () => {
    const { container } = render(
      <CirclePacking
        items={[
          { id: 'ok', label: 'ok', value: 5 },
          { id: 'zero', label: 'zero', value: 0 },
          { id: 'neg', label: 'neg', value: -3 },
          { id: 'nan', label: 'nan', value: Number.NaN },
          { id: 'none', label: 'none' },
          { id: 'empty', label: 'empty', children: [{ id: 'x', label: 'x', value: 0 }] },
        ]}
      />,
    );
    expect(circles(container)).toHaveLength(1);
  });

  it('項目が空でもエラーにならない', () => {
    const { container } = render(<CirclePacking items={[]} />);
    expect(circles(container)).toHaveLength(0);
  });

  it('ラベルが無ければ装飾（aria-hidden）、あれば画像として扱う', () => {
    const { container, rerender } = render(<CirclePacking items={FLAT} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<CirclePacking items={FLAT} aria-label="内わけ" />);
    expect(screen.getByRole('img', { name: '内わけ' })).toBeInTheDocument();
  });

  it('葉に title（名前と値）を付け、formatValue で値の表示を変えられる', () => {
    const { container } = render(
      <CirclePacking items={FLAT} formatValue={(v) => `${v}こ`} />,
    );
    const titles = Array.from(container.querySelectorAll('title')).map((t) => t.textContent);
    expect(titles).toContain('ああ: 40こ');
  });

  it('選択手段を渡さなければ葉は操作対象にならない', () => {
    render(<CirclePacking items={FLAT} aria-label="x" />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('非制御: defaultValue を初期選択にし、クリックで選択・再クリックで解除', () => {
    const onValueChange = vi.fn();
    render(<CirclePacking items={FLAT} aria-label="x" defaultValue="b" onValueChange={onValueChange} />);
    expect(screen.getAllByRole('button')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'いい' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'ああ' }));
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    expect(screen.getByRole('button', { name: 'ああ' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'いい' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'ああ' }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole('button', { name: 'ああ' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御: value に従い、通知だけで自動では変わらない', () => {
    const onValueChange = vi.fn();
    render(<CirclePacking items={FLAT} aria-label="x" value="c" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'ああ' }));
    expect(onValueChange).toHaveBeenCalledWith('a');
    expect(screen.getByRole('button', { name: 'うう' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'ああ' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御（親の state）で選択が切り替わる', () => {
    function Host() {
      const [v, setV] = useState<string | null>(null);
      return <CirclePacking items={FLAT} aria-label="x" value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: 'ええ' }));
    expect(screen.getByRole('button', { name: 'ええ' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Enter / Space で選択できる', () => {
    const onValueChange = vi.fn();
    render(<CirclePacking items={FLAT} aria-label="x" onValueChange={onValueChange} />);
    const a = screen.getByRole('button', { name: 'ああ' });
    expect(a).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(a, { key: 'Enter' });
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    fireEvent.keyDown(screen.getByRole('button', { name: 'いい' }), { key: ' ' });
    expect(onValueChange).toHaveBeenLastCalledWith('b');
    fireEvent.keyDown(a, { key: 'x' });
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('disabled: 選択できず、フォーカス対象から外れ、aria-disabled になる', () => {
    const onValueChange = vi.fn();
    render(<CirclePacking items={FLAT} aria-label="x" onValueChange={onValueChange} disabled />);
    const a = screen.getByRole('button', { name: 'ああ' });
    expect(a).toHaveAttribute('aria-disabled', 'true');
    expect(a).not.toHaveAttribute('tabindex');
    fireEvent.click(a);
    fireEvent.keyDown(a, { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('group', { name: 'x' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('群（子を持つ項目）は選択対象にならない', () => {
    render(<CirclePacking items={TREE} aria-label="x" defaultValue={null} onValueChange={() => {}} />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.queryByRole('button', { name: 'グループ' })).toBeNull();
  });

  it('大きな円にだけ名前を重ねる', () => {
    const { container } = render(
      <CirclePacking
        items={[
          { id: 'big', label: 'おおきい', value: 1000 },
          { id: 'tiny', label: 'ちいさいちいさい', value: 1 },
        ]}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map((t) => t.textContent);
    expect(texts).toEqual(['おおきい']);
  });

  it('className と任意の属性を引き継ぐ', () => {
    const { container } = render(<CirclePacking items={FLAT} className="extra" data-testid="cp" />);
    expect(container.querySelector('svg')).toHaveClass('rgu-circle-packing', 'extra');
    expect(screen.getByTestId('cp')).toBeInTheDocument();
  });
});

describe('CirclePacking の CSS', () => {
  it('選択・無効・フォーカスの状態を持ち、色はトークンで指定する', () => {
    expect(circlePackingCss).toContain('.rgu-circle-packing__node--selected');
    expect(circlePackingCss).toContain('.rgu-circle-packing--disabled');
    expect(circlePackingCss).toContain(':focus-visible');
    expect(circlePackingCss).toContain('var(--rgu-color-accent)');
  });

  it('hover の見た目は無効（aria-disabled）の葉に効かない', () => {
    const { container } = render(<CirclePacking items={FLAT} defaultValue={FLAT[0]!.id} disabled />);
    const leaves = container.querySelectorAll('.rgu-circle-packing__node--leaf');
    expect(leaves.length).toBeGreaterThan(0);
    leaves.forEach((g) => expect(g).toHaveAttribute('aria-disabled', 'true'));
    const hoverRules = circlePackingCss
      .split('}')
      .map((r) => r.split('{')[0]!.trim())
      .filter((sel) => sel.includes(':hover'));
    expect(hoverRules.length).toBeGreaterThan(0);
    hoverRules.forEach((sel) => expect(sel).toContain(":not([aria-disabled='true'])"));
  });

  it('選択中の葉のフォーカス縁は fill（accent）と別のトークンにする', () => {
    const rule = circlePackingCss
      .split('}')
      .find((r) => r.includes('--selected[role=\'button\']:focus-visible'));
    expect(rule).toBeDefined();
    expect(rule).toContain('stroke: var(--rgu-color-text)');
  });
});
