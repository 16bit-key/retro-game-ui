import { act, render, screen } from '@testing-library/react';
import { Parallax } from './Parallax';

const PARALLAX_REACH = 200;

const mockMatchMedia = (reduce: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
};

const stubTop = (el: HTMLElement, top: number) => {
  el.getBoundingClientRect = () => ({ top }) as DOMRect;
};

const bgOf = (root: HTMLElement) => root.querySelector('.rgu-parallax__bg') as HTMLElement;

type Listener = () => void;

/** A matchMedia mock that can fire change and also tracks the number of subscriptions. */
const mockChangeableMatchMedia = (initialReduce: boolean) => {
  const state = { reduce: initialReduce, listeners: new Set<Listener>() };
  window.matchMedia = ((query: string) => ({
    get matches() {
      return state.reduce && query.includes('reduce');
    },
    media: query,
    addEventListener: (_: string, l: Listener) => state.listeners.add(l),
    removeEventListener: (_: string, l: Listener) => state.listeners.delete(l),
  })) as unknown as typeof window.matchMedia;
  const change = (reduce: boolean) => {
    state.reduce = reduce;
    state.listeners.forEach((l) => l());
  };
  return { state, change };
};

describe('Parallax', () => {
  afterEach(() => {
    // @ts-expect-error test cleanup
    delete window.matchMedia;
  });

  it('中身と背景画像を描画する', () => {
    mockMatchMedia(false);
    render(<Parallax src="/bg.png">なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    expect(el).toHaveClass('rgu-parallax');
    expect(bgOf(el).style.backgroundImage).toContain('/bg.png');
  });

  it('スクロールに合わせて背景位置が speed の割合で動く', () => {
    mockMatchMedia(false);
    render(<Parallax src="/bg.png" speed={0.5}>なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    stubTop(el, -100);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe('translateY(50px)');
  });

  it('オフセットは上限（±PARALLAX_REACH）に収まる', () => {
    mockMatchMedia(false);
    render(<Parallax src="/bg.png" speed={1}>なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    stubTop(el, -5000);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe(`translateY(${PARALLAX_REACH}px)`);
    stubTop(el, 5000);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe(`translateY(${-PARALLAX_REACH}px)`);
  });

  it('背景層の余白量をカスタムプロパティで渡す（上限と同じ値）', () => {
    mockMatchMedia(false);
    render(<Parallax src="/bg.png">なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    expect(bgOf(el).style.getPropertyValue('--rgu-parallax-reach')).toBe(`${PARALLAX_REACH}px`);
  });

  it('背景層は装飾として支援技術から隠す', () => {
    mockMatchMedia(false);
    render(<Parallax src="/bg.png">なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    expect(bgOf(el)).toHaveAttribute('aria-hidden', 'true');
  });

  it('途中で動きを減らす設定になると背景を固定に戻す', () => {
    const { change } = mockChangeableMatchMedia(false);
    render(<Parallax src="/bg.png">なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    stubTop(el, -100);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe('translateY(50px)');
    act(() => change(true));
    expect(bgOf(el).style.transform).toBe('translateY(0px)');
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe('translateY(0px)');
  });

  it('途中で動きを減らす設定が解除されるとスクロール追随を再開する', () => {
    const { change } = mockChangeableMatchMedia(true);
    render(<Parallax src="/bg.png">なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    stubTop(el, -100);
    act(() => change(false));
    expect(bgOf(el).style.transform).toBe('translateY(50px)');
    stubTop(el, -200);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe('translateY(100px)');
  });

  it('アンマウントで change の購読を解除する', () => {
    const { state } = mockChangeableMatchMedia(false);
    const { unmount } = render(<Parallax src="/bg.png">なか</Parallax>);
    expect(state.listeners.size).toBe(1);
    unmount();
    expect(state.listeners.size).toBe(0);
  });

  it('動きを減らす設定では背景を固定する', () => {
    mockMatchMedia(true);
    render(<Parallax src="/bg.png">なか</Parallax>);
    const el = screen.getByText('なか').parentElement as HTMLElement;
    stubTop(el, -100);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bgOf(el).style.transform).toBe('translateY(0px)');
  });
});
