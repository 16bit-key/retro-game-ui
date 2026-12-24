import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SpriteIcon } from './SpriteIcon';
import { getSprite, registerSprite, registerSprites, standardSpriteNames } from './sprite-glyphs';
import { readCss } from '../test/readCss';

const svgOf = (container: HTMLElement) => container.querySelector('svg')!;

describe('SpriteIcon', () => {
  afterEach(() => vi.restoreAllMocks());

  it('登録済みの name から SVG を描く（既定は2倍）', () => {
    const { container } = render(<SpriteIcon name="robot" />);
    const svg = svgOf(container);
    expect(svg).toHaveClass('rgu-sprite');
    expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
    expect(svg).toHaveAttribute('shape-rendering', 'crispEdges');
    expect(svg).toHaveAttribute('data-sprite', 'robot');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('scale は整数に丸め、最小 1 で拡大する', () => {
    const { container, rerender } = render(<SpriteIcon name="slime" scale={5} />);
    expect(svgOf(container)).toHaveAttribute('width', '80');
    rerender(<SpriteIcon name="slime" scale={2.6} />);
    expect(svgOf(container)).toHaveAttribute('width', '48');
    rerender(<SpriteIcon name="slime" scale={0} />);
    expect(svgOf(container)).toHaveAttribute('width', '16');
  });

  it('title があれば role=img で読み上げ名を持つ', () => {
    const { container } = render(<SpriteIcon name="heart" title="たいりょく" />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).not.toHaveAttribute('aria-hidden');
    expect(svg.querySelector('title')).toHaveTextContent('たいりょく');
  });

  it('既定の色はテーマのトークン（--rgu-sprite-N）を指す', () => {
    const { container } = render(<SpriteIcon name="cap-boy" />);
    const fills = new Set([...container.querySelectorAll('rect')].map((r) => (r as SVGRectElement).style.fill));
    expect(fills).toEqual(new Set(['var(--rgu-sprite-1)', 'var(--rgu-sprite-2)', 'var(--rgu-sprite-3)', 'var(--rgu-sprite-4)']));
  });

  it('palette で記号ごとの色を上書きできる', () => {
    const { container } = render(<SpriteIcon name="slime" palette={{ '2': 'red' }} />);
    const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
    const body = rects.filter((r) => r.getAttribute('data-cell') === '2');
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((r) => r.style.fill === 'red')).toBe(true);
    const outline = rects.find((r) => r.getAttribute('data-cell') === '1')!;
    expect(outline.style.fill).toBe('var(--rgu-sprite-1)');
  });

  it('className と追加の属性を受け付ける', () => {
    const { container } = render(<SpriteIcon name="slime" className="extra" data-x="1" />);
    expect(svgOf(container)).toHaveClass('rgu-sprite', 'extra');
    expect(svgOf(container)).toHaveAttribute('data-x', '1');
  });

  it('未登録の name は何も描かず警告する', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(<SpriteIcon name="no-such-sprite" />);
    expect(container.firstChild).toBeNull();
    expect(warn).toHaveBeenCalled();
  });
});

describe('スプライトのレジストリ', () => {
  it('初期収録グリフはすべて 16×16 で、記号は 1〜4 と透明のみ', () => {
    expect(standardSpriteNames).toEqual(expect.arrayContaining(['cap-boy', 'bug-catcher', 'robot', 'slime']));
    for (const name of standardSpriteNames) {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) {
        expect(row).toMatch(/^[.1-4]{16}$/);
      }
    }
  });

  describe('追加収録の9件（#161）', () => {
    const added = ['hero-boy', 'rival-boy', 'girl', 'professor', 'fisher', 'round-monster', 'bird', 'fish', 'dog'];

    it('standardSpriteNames に含まれる', () => {
      expect(standardSpriteNames).toEqual(expect.arrayContaining(added));
    });

    it.each(added)('%s は 16×16 で、記号は . と 1〜4 のみ・色の直書きや palette 上書きが無い', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) expect(row).toMatch(/^[.1-4]{16}$/);
      expect(glyph.palette).toBeUndefined();
      expect(glyph.grid.join('')).toMatch(/[1-4]/);
    });

    it.each(added)('%s を name 指定で表示でき、既定のテーマトークンを指す', (name) => {
      const { container } = render(<SpriteIcon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute('data-sprite', name);
      expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
      const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
      expect(rects.length).toBeGreaterThan(0);
      expect(rects.every((r) => /^var\(--rgu-sprite-[1-4]\)$/.test(r.style.fill))).toBe(true);
    });

    it('hero-boy は cap-boy と、round-monster は slime と別デザイン', () => {
      expect(getSprite('hero-boy')!.grid).not.toEqual(getSprite('cap-boy')!.grid);
      expect(getSprite('round-monster')!.grid).not.toEqual(getSprite('slime')!.grid);
    });
  });

  describe('追加収録の10件（#210）', () => {
    const added = ['mage', 'knight', 'priest', 'villager', 'shopkeeper', 'soldier', 'pirate', 'ninja', 'king', 'princess'];

    it('standardSpriteNames に含まれる', () => {
      expect(standardSpriteNames).toEqual(expect.arrayContaining(added));
    });

    it.each(added)('%s は 16×16 で、記号は . と 1〜4 のみ・色の直書きや palette 上書きが無い', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) expect(row).toMatch(/^[.1-4]{16}$/);
      expect(glyph.palette).toBeUndefined();
      expect(glyph.grid.join('')).toMatch(/[1-4]/);
    });

    it.each(added)('%s を name 指定で表示でき、既定のテーマトークンを指す', (name) => {
      const { container } = render(<SpriteIcon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute('data-sprite', name);
      expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
      const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
      expect(rects.length).toBeGreaterThan(0);
      expect(rects.every((r) => /^var\(--rgu-sprite-[1-4]\)$/.test(r.style.fill))).toBe(true);
    });

    it('knight は soldier と別デザイン', () => {
      expect(getSprite('knight')!.grid).not.toEqual(getSprite('soldier')!.grid);
    });

    it('pirate は瞬きで左目だけが閉じる（右目は眼帯）', () => {
      const glyph = getSprite('pirate')!;
      const blinkFrame = glyph.frames![glyph.frames!.length - 1]!;
      expect(blinkFrame[6]).not.toBe(glyph.grid[6]);
      expect(blinkFrame[6]![5]).toBe('3');
      expect(blinkFrame[6]![8]).toBe('1');
    });
  });

  describe('追加収録の10件（#211）', () => {
    const added = ['ghost', 'bat', 'snake', 'mushroom', 'crab', 'octopus', 'dragon', 'skeleton', 'cyclops', 'witch'];

    it('standardSpriteNames に含まれる', () => {
      expect(standardSpriteNames).toEqual(expect.arrayContaining(added));
    });

    it.each(added)('%s は 16×16 で、記号は . と 1〜4 のみ・色の直書きや palette 上書きが無い', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) expect(row).toMatch(/^[.1-4]{16}$/);
      expect(glyph.palette).toBeUndefined();
      expect(glyph.grid.join('')).toMatch(/[1-4]/);
    });

    it.each(added)('%s を name 指定で表示でき、既定のテーマトークンを指す', (name) => {
      const { container } = render(<SpriteIcon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute('data-sprite', name);
      expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
      const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
      expect(rects.length).toBeGreaterThan(0);
      expect(rects.every((r) => /^var\(--rgu-sprite-[1-4]\)$/.test(r.style.fill))).toBe(true);
    });

    it('skeleton は上下動のみ（眼窩は面のため瞬きなし）で、フレームは2枚', () => {
      const glyph = getSprite('skeleton')!;
      expect(glyph.frames).toHaveLength(2);
      expect(glyph.frames![1]).not.toEqual(glyph.grid);
    });

    it('cyclops は瞬きで瞳が消える（目は1つ）', () => {
      const glyph = getSprite('cyclops')!;
      const blinkFrame = glyph.frames![glyph.frames!.length - 1]!;
      expect(blinkFrame[6]![8]).toBe('3');
      expect(blinkFrame[6]![9]).toBe('3');
    });
  });

  describe('追加収録の6件（#212）', () => {
    const added = ['cat', 'rabbit', 'frog', 'penguin', 'bear', 'wolf'];

    it('standardSpriteNames に含まれる', () => {
      expect(standardSpriteNames).toEqual(expect.arrayContaining(added));
    });

    it.each(added)('%s は 16×16 で、記号は . と 1〜4 のみ・色の直書きや palette 上書きが無い', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) expect(row).toMatch(/^[.1-4]{16}$/);
      expect(glyph.palette).toBeUndefined();
      expect(glyph.grid.join('')).toMatch(/[1-4]/);
    });

    it.each(added)('%s を name 指定で表示でき、既定のテーマトークンを指す', (name) => {
      const { container } = render(<SpriteIcon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute('data-sprite', name);
      expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
      const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
      expect(rects.length).toBeGreaterThan(0);
      expect(rects.every((r) => /^var\(--rgu-sprite-[1-4]\)$/.test(r.style.fill))).toBe(true);
    });

    it('cat は dog と別デザイン、wolf は bear と別デザイン', () => {
      expect(getSprite('cat')!.grid).not.toEqual(getSprite('dog')!.grid);
      expect(getSprite('wolf')!.grid).not.toEqual(getSprite('bear')!.grid);
    });
  });

  describe('追加収録の5件（#213）', () => {
    const added = ['chest', 'key', 'sword', 'shield', 'crown'];

    it('standardSpriteNames に含まれる', () => {
      expect(standardSpriteNames).toEqual(expect.arrayContaining(added));
    });

    it.each(added)('%s は 16×16 で、記号は . と 1〜4 のみ・色の直書きや palette 上書きが無い', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) expect(row).toMatch(/^[.1-4]{16}$/);
      expect(glyph.palette).toBeUndefined();
      expect(glyph.grid.join('')).toMatch(/[1-4]/);
    });

    it.each(added)('%s を name 指定で表示でき、既定のテーマトークンを指す', (name) => {
      const { container } = render(<SpriteIcon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute('data-sprite', name);
      expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
      const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
      expect(rects.length).toBeGreaterThan(0);
      expect(rects.every((r) => /^var\(--rgu-sprite-[1-4]\)$/.test(r.style.fill))).toBe(true);
    });

    it.each(added)('%s は目が無いので上下動のみ（フレームは2枚）', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.frames).toHaveLength(2);
      expect(glyph.frames![1]).not.toEqual(glyph.grid);
    });
  });

  describe('追加収録の5件（#214）', () => {
    const added = ['star', 'moon', 'sun', 'flower', 'bolt'];

    it('standardSpriteNames に含まれ、全体で50件になる（#209 完了）', () => {
      expect(standardSpriteNames).toEqual(expect.arrayContaining(added));
      expect(standardSpriteNames).toHaveLength(50);
    });

    it.each(added)('%s は 16×16 で、記号は . と 1〜4 のみ・色の直書きや palette 上書きが無い', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.grid).toHaveLength(16);
      for (const row of glyph.grid) expect(row).toMatch(/^[.1-4]{16}$/);
      expect(glyph.palette).toBeUndefined();
      expect(glyph.grid.join('')).toMatch(/[1-4]/);
    });

    it.each(added)('%s を name 指定で表示でき、既定のテーマトークンを指す', (name) => {
      const { container } = render(<SpriteIcon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute('data-sprite', name);
      expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
      const rects = [...container.querySelectorAll('rect')] as SVGRectElement[];
      expect(rects.length).toBeGreaterThan(0);
      expect(rects.every((r) => /^var\(--rgu-sprite-[1-4]\)$/.test(r.style.fill))).toBe(true);
    });

    it.each(added)('%s は目が無いので上下動のみ（フレームは2枚）', (name) => {
      const glyph = getSprite(name)!;
      expect(glyph.frames).toHaveLength(2);
      expect(glyph.frames![1]).not.toEqual(glyph.grid);
    });

    it('cyclops の瞳は目の中央にある（#211 の微修正）', () => {
      const glyph = getSprite('cyclops')!;
      expect(glyph.grid[6]).toBe('..123331133321..');
      const blinkFrame = glyph.frames![glyph.frames!.length - 1]!;
      expect(blinkFrame[6]![7]).toBe('3');
      expect(blinkFrame[6]![8]).toBe('3');
    });
  });

  it('利用者がグリフを登録して表示できる', () => {
    registerSprite('test-dot', { grid: ['1.', '.2'], palette: { '1': 'blue' } });
    const { container } = render(<SpriteIcon name="test-dot" scale={3} />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('width', '6');
    expect(svg).toHaveAttribute('height', '6');
    const rects = container.querySelectorAll('rect');
    expect(rects).toHaveLength(2);
    expect((rects[0] as SVGRectElement).style.fill).toBe('blue');
    expect((rects[1] as SVGRectElement).style.fill).toBe('var(--rgu-sprite-2)');
  });

  it('同じ記号の連続は1つの矩形にまとめる', () => {
    registerSprites({ 'test-run': { grid: ['111.11'] } });
    const { container } = render(<SpriteIcon name="test-run" />);
    const widths = [...container.querySelectorAll('rect')].map((r) => r.getAttribute('width'));
    expect(widths).toEqual(['3', '2']);
  });

  it('行の長さが揃わない・空のグリッドは登録できない', () => {
    expect(() => registerSprite('bad-a', { grid: ['11', '1'] })).toThrow();
    expect(() => registerSprite('bad-b', { grid: [] })).toThrow();
    expect(() => registerSprite('bad-c', { grid: [''] })).toThrow();
  });
});

describe('フレームアニメーション（#162）', () => {
  const A = ['1.', '..'];
  const B = ['.1', '..'];
  const C = ['..', '1.'];
  const cellOf = (container: HTMLElement) => {
    const r = container.querySelector('rect')!;
    return `${r.getAttribute('x')},${r.getAttribute('y')}`;
  };
  const mockMotion = (reduce: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query.includes('reduce'), media: query }));

  registerSprite('anim-two', { grid: A, frames: [A, B] });
  registerSprite('anim-three', { grid: A, frames: [A, B, C] });
  registerSprite('anim-one', { grid: A, frames: [A] });
  registerSprite('anim-none', { grid: A });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('既定（animate 未指定）では時間が経っても静止画のまま', () => {
    vi.useFakeTimers();
    const { container } = render(<SpriteIcon name="anim-two" />);
    expect(cellOf(container)).toBe('0,0');
    act(() => void vi.advanceTimersByTime(5000));
    expect(cellOf(container)).toBe('0,0');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('animate 有効時は frameMs ごとにフレームが切り替わり、最後の次は先頭に戻る', () => {
    vi.useFakeTimers();
    const { container } = render(<SpriteIcon name="anim-three" animate frameMs={100} />);
    expect(cellOf(container)).toBe('0,0');
    act(() => void vi.advanceTimersByTime(99));
    expect(cellOf(container)).toBe('0,0');
    act(() => void vi.advanceTimersByTime(1));
    expect(cellOf(container)).toBe('1,0');
    act(() => void vi.advanceTimersByTime(100));
    expect(cellOf(container)).toBe('0,1');
    act(() => void vi.advanceTimersByTime(100));
    expect(cellOf(container)).toBe('0,0');
  });

  it('frameMs の既定は 400ms', () => {
    vi.useFakeTimers();
    const { container } = render(<SpriteIcon name="anim-two" animate />);
    act(() => void vi.advanceTimersByTime(399));
    expect(cellOf(container)).toBe('0,0');
    act(() => void vi.advanceTimersByTime(1));
    expect(cellOf(container)).toBe('1,0');
  });

  it('frames が無いグリフ・フレームが1つのグリフは animate でも静止（タイマーも張らない）', () => {
    vi.useFakeTimers();
    const { container: a } = render(<SpriteIcon name="anim-none" animate frameMs={50} />);
    const { container: b } = render(<SpriteIcon name="anim-one" animate frameMs={50} />);
    const before = a.innerHTML;
    act(() => void vi.advanceTimersByTime(1000));
    expect(a.innerHTML).toBe(before);
    expect(cellOf(b)).toBe('0,0');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('prefers-reduced-motion では animate 指定でも1フレーム目で静止する', () => {
    vi.useFakeTimers();
    mockMotion(true);
    const { container } = render(<SpriteIcon name="anim-two" animate frameMs={100} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(cellOf(container)).toBe('0,0');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('動きを減らす設定が無い環境（reduce でない）では通常どおり動く', () => {
    vi.useFakeTimers();
    mockMotion(false);
    const { container } = render(<SpriteIcon name="anim-two" animate frameMs={100} />);
    act(() => void vi.advanceTimersByTime(100));
    expect(cellOf(container)).toBe('1,0');
  });

  it('静止時の描画（1フレーム目）は frames の有無で同一', () => {
    registerSprite('anim-same', { grid: A });
    const { container: a } = render(<SpriteIcon name="anim-same" />);
    const { container: b } = render(<SpriteIcon name="anim-two" />);
    const strip = (c: HTMLElement) => c.innerHTML.replace(/data-sprite="[^"]*"/, '');
    expect(strip(a)).toBe(strip(b));
  });

  it('animate を切ると1フレーム目に戻りタイマーも止まる', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<SpriteIcon name="anim-two" animate frameMs={100} />);
    act(() => void vi.advanceTimersByTime(100));
    expect(cellOf(container)).toBe('1,0');
    rerender(<SpriteIcon name="anim-two" frameMs={100} />);
    expect(cellOf(container)).toBe('0,0');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('アンマウントでタイマーが解除される', () => {
    vi.useFakeTimers();
    const { unmount } = render(<SpriteIcon name="anim-two" animate frameMs={100} />);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('frames の形式検証: 寸法不一致・先頭が grid と違う・空は登録できない', () => {
    expect(() => registerSprite('bad-f1', { grid: A, frames: [A, ['1.']] })).toThrow();
    expect(() => registerSprite('bad-f2', { grid: A, frames: [A, ['1..', '...']] })).toThrow();
    expect(() => registerSprite('bad-f3', { grid: A, frames: [B, A] })).toThrow();
    expect(() => registerSprite('bad-f4', { grid: A, frames: [] })).toThrow();
  });

  it('frames の記号も . と 1〜4 のみ（登録した全フレームを検査）', () => {
    for (const name of ['anim-two', 'anim-three']) {
      for (const frame of getSprite(name)!.frames!) {
        for (const row of frame) expect(row).toMatch(/^[.1-4]+$/);
      }
    }
  });

  it('frames 内の不正記号は登録時に弾かれず、描画では色指定なしの矩形（data-cell=記号）になる', () => {
    registerSprite('anim-bad-symbol', { grid: A, frames: [A, ['x.', '..']] });
    vi.useFakeTimers();
    const { container } = render(<SpriteIcon name="anim-bad-symbol" animate frameMs={100} />);
    expect(container.querySelector('rect')!.getAttribute('data-cell')).toBe('1');
    act(() => void vi.advanceTimersByTime(100));
    const rect = container.querySelector('rect')!;
    expect(rect.getAttribute('data-cell')).toBe('x');
    expect((rect as unknown as SVGElement).style.fill).toBe('');
  });

  it('表示中に name が変わると新しいグリフは先頭フレームから始まり、間隔も数え直す', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<SpriteIcon name="anim-three" animate frameMs={100} />);
    act(() => void vi.advanceTimersByTime(100));
    expect(cellOf(container)).toBe('1,0');
    rerender(<SpriteIcon name="anim-two" animate frameMs={100} />);
    expect(cellOf(container)).toBe('0,0');
    act(() => void vi.advanceTimersByTime(99));
    expect(cellOf(container)).toBe('0,0');
    act(() => void vi.advanceTimersByTime(1));
    expect(cellOf(container)).toBe('1,0');
  });

  it('標準グリフはすべて frames を持つ（#197 で新設。先頭は grid と同一・寸法一致・実際に動く）', () => {
    for (const name of standardSpriteNames) {
      const glyph = getSprite(name)!;
      expect(glyph.frames, name).toBeDefined();
      expect(glyph.frames!.length, name).toBeGreaterThanOrEqual(2);
      expect(glyph.frames![0], name).toEqual(glyph.grid);
      for (const frame of glyph.frames!) {
        expect(frame, name).toHaveLength(16);
        for (const row of frame) expect(row).toMatch(/^[.1-4]{16}$/);
      }
      // at least one frame differs from grid, so the animation changes the rendering
      expect(glyph.frames!.some((f) => f !== glyph.grid), name).toBe(true);
    }
  });

  it('標準グリフも animate でフレームが切り替わる（#197）', () => {
    vi.useFakeTimers();
    const { container } = render(<SpriteIcon name="cap-boy" animate frameMs={100} />);
    const before = container.innerHTML;
    act(() => void vi.advanceTimersByTime(100));
    expect(container.innerHTML).not.toBe(before);
  });
});

describe('sprite.css', () => {
  it('ドット感を保つ描画指定を持つ', () => {
    expect(readCss('components/sprite.css')).toMatch(/image-rendering:\s*pixelated/);
  });
});
