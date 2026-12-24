import { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SunburstChart } from './SunburstChart';
import type { SunburstNode } from './SunburstChart';
import { readCss } from '../test/readCss';

const data: SunburstNode[] = [
  {
    name: 'まほう',
    children: [
      { name: 'ほのお', value: 30 },
      { name: 'こおり', value: 10 },
    ],
  },
  { name: 'ぶき', value: 40 },
  { name: 'どうぐ', value: 20, id: 'items' },
  { name: 'から', value: 0 },
];

const slices = (container: HTMLElement) => Array.from(container.querySelectorAll('.rgu-sunburst__slice'));

describe('SunburstChart', () => {
  it('大きさ 0 の枝を除いて区画を描き、名前・値・割合をアクセシブルネームにする', () => {
    const { container } = render(<SunburstChart aria-label="しなもの" data={data} />);
    expect(screen.getByRole('group', { name: 'しなもの' })).toBeInTheDocument();
    expect(slices(container)).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'まほう: 40（40%）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ほのお: 30（30%）' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /から/ })).toBeNull();
  });

  it('階層を data-depth、枝を data-branch（子孫は親と同じ）で表す', () => {
    render(<SunburstChart data={data} />);
    const child = screen.getByRole('button', { name: /ほのお/ });
    expect(child).toHaveAttribute('data-depth', '1');
    expect(child).toHaveAttribute('data-branch', '1');
    expect(screen.getByRole('button', { name: /ぶき/ })).toHaveAttribute('data-branch', '2');
  });

  it('子を持つ節の大きさは子の合計で、枝が1つだけでも全周を描ける', () => {
    const { container } = render(<SunburstChart data={[{ name: 'ぜんぶ', value: 5 }]} />);
    const d = slices(container)[0]!.getAttribute('d')!;
    expect(d.match(/M /g)).toHaveLength(2);
  });

  it('データが空なら区画を描かない', () => {
    const { container } = render(<SunburstChart data={[]} />);
    expect(slices(container)).toHaveLength(0);
  });

  it('非制御: クリックで選択し、再クリックで解除する', () => {
    const onValueChange = vi.fn();
    render(<SunburstChart data={data} onValueChange={onValueChange} />);
    const slice = screen.getByRole('button', { name: /ぶき/ });
    fireEvent.click(slice);
    expect(slice).toHaveAttribute('aria-pressed', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith('#1');
    fireEvent.click(slice);
    expect(slice).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('id 指定の区画は id がキーになる', () => {
    const onValueChange = vi.fn();
    render(<SunburstChart data={data} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: /どうぐ/ }));
    expect(onValueChange).toHaveBeenCalledWith('items');
  });

  it('利用者の id が位置キーと同じ見た目（"1"）でも、別の区画と取り違えない', () => {
    const onValueChange = vi.fn();
    const clash: SunburstNode[] = [
      { name: 'あ', value: 10, id: '1' },
      { name: 'い', value: 10 },
    ];
    render(<SunburstChart data={clash} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: /あ/ }));
    expect(screen.getByRole('button', { name: /あ/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /い/ })).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith('1');
  });

  it('defaultValue で初期選択し、中央に選択中の名前と値を出す', () => {
    const { container } = render(<SunburstChart data={data} defaultValue="#0.0" />);
    expect(screen.getByRole('button', { name: /ほのお/ })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.rgu-sunburst__name')).toHaveTextContent('ほのお');
    expect(container.querySelector('.rgu-sunburst__value')).toHaveTextContent('30');
  });

  it('選択なしの中央は合計を出す', () => {
    const { container } = render(<SunburstChart data={data} />);
    expect(container.querySelector('.rgu-sunburst__name')).toBeNull();
    expect(container.querySelector('.rgu-sunburst__value')).toHaveTextContent('100');
  });

  it('制御: value が選択を決め、操作では onValueChange だけが呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<SunburstChart data={data} value="#1" onValueChange={onValueChange} />);
    expect(screen.getByRole('button', { name: /ぶき/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /どうぐ/ }));
    expect(onValueChange).toHaveBeenCalledWith('items');
    expect(screen.getByRole('button', { name: /どうぐ/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御（親が状態を持つ）で選択が移る', () => {
    function Host() {
      const [v, setV] = useState<string | null>(null);
      return <SunburstChart data={data} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: /ぶき/ }));
    expect(screen.getByRole('button', { name: /ぶき/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('formatValue で値の表示形式を変えられる', () => {
    render(<SunburstChart data={data} formatValue={(n) => `${n}G`} />);
    expect(screen.getByRole('button', { name: 'ぶき: 40G（40%）' })).toBeInTheDocument();
  });

  it('タブ停止は1か所（先頭）で、フォーカスした区画へ移る', () => {
    render(<SunburstChart data={data} />);
    const first = screen.getByRole('button', { name: /^まほう/ });
    const other = screen.getByRole('button', { name: /ぶき/ });
    expect(first).toHaveAttribute('tabindex', '0');
    expect(other).toHaveAttribute('tabindex', '-1');
    fireEvent.focus(other);
    expect(other).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');
  });

  it('キー操作: Enter/Space で選択、矢印で隣・親・子へ、Home/End で端へ', () => {
    render(<SunburstChart data={data} />);
    const magic = screen.getByRole('button', { name: /^まほう/ });
    magic.focus();
    fireEvent.keyDown(magic, { key: 'ArrowRight' });
    const weapon = screen.getByRole('button', { name: /ぶき/ });
    expect(weapon).toHaveFocus();
    fireEvent.keyDown(weapon, { key: 'End' });
    expect(screen.getByRole('button', { name: /どうぐ/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(magic).toHaveFocus();
    fireEvent.keyDown(magic, { key: 'ArrowDown' });
    const fire = screen.getByRole('button', { name: /ほのお/ });
    expect(fire).toHaveFocus();
    fireEvent.keyDown(fire, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: /こおり/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(magic).toHaveFocus();
    fireEvent.keyDown(magic, { key: 'Enter' });
    expect(magic).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(magic, { key: ' ' });
    expect(magic).toHaveAttribute('aria-pressed', 'false');
  });

  it('disabled: 選択できず、タブ停止も無く、aria-disabled が付く', () => {
    const onValueChange = vi.fn();
    const { container } = render(<SunburstChart data={data} disabled onValueChange={onValueChange} />);
    const slice = screen.getByRole('button', { name: /ぶき/ });
    expect(container.firstChild).toHaveAttribute('data-disabled', 'true');
    expect(slice).toHaveAttribute('aria-disabled', 'true');
    expect(slice).toHaveAttribute('tabindex', '-1');
    fireEvent.click(slice);
    fireEvent.keyDown(slice, { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('className と任意の属性を外側に渡す', () => {
    const { container } = render(<SunburstChart data={data} className="x" data-testid="s" />);
    expect(container.firstChild).toHaveClass('rgu-sunburst', 'x');
    expect(screen.getByTestId('s')).toBe(container.firstChild);
  });

  it('全テーマ共通で使うトークン（枝色 1〜6 と境界線の太さ）を CSS が参照する', () => {
    const css = readCss('components/sunburst-chart.css');
    for (let i = 1; i <= 6; i++) expect(css).toContain(`var(--rgu-sunburst-color-${i})`);
    expect(css).toContain('var(--rgu-sunburst-stroke-width)');
  });
});
