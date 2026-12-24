import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { InfiniteScroll } from './InfiniteScroll';

type Entry = { isIntersecting: boolean };
let instances: FakeObserver[] = [];
class FakeObserver {
  disconnected = false;
  constructor(
    public cb: (entries: Entry[]) => void,
    public options?: IntersectionObserverInit,
  ) {
    instances.push(this);
  }
  observe() {}
  disconnect() {
    this.disconnected = true;
  }
  fire(isIntersecting = true) {
    this.cb([{ isIntersecting }]);
  }
}
const live = () => instances.filter((o) => !o.disconnected);
const first = (): FakeObserver => {
  const o = live()[0];
  if (!o) throw new Error('observer がありません');
  return o;
};

beforeEach(() => {
  instances = [];
  vi.stubGlobal('IntersectionObserver', FakeObserver);
});
afterEach(() => vi.unstubAllGlobals());

describe('InfiniteScroll', () => {
  it('子要素を描画し、続きがあれば手動ボタンを出す', () => {
    const { container } = render(
      <InfiniteScroll hasMore onLoadMore={() => {}}>
        <p>一件目</p>
      </InfiniteScroll>,
    );
    expect(screen.getByText('一件目')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('rgu-infinitescroll');
    expect(screen.getByRole('button', { name: 'もっと読む' })).toBeInTheDocument();
  });

  it('末尾の目印が見えたら onLoadMore を呼ぶ。見えていない通知では呼ばない', () => {
    const onLoadMore = vi.fn();
    render(<InfiniteScroll hasMore onLoadMore={onLoadMore} />);
    act(() => first().fire(false));
    expect(onLoadMore).not.toHaveBeenCalled();
    act(() => first().fire(true));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('読み込み中は監視せず、ローダーと aria-busy を出す。完了後に監視を作り直す', () => {
    const onLoadMore = vi.fn();
    const { rerender, container } = render(<InfiniteScroll hasMore loading onLoadMore={onLoadMore} />);
    expect(live()).toHaveLength(0);
    expect(screen.getByText('読み込み中…')).toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    rerender(<InfiniteScroll hasMore onLoadMore={onLoadMore} />);
    expect(live()).toHaveLength(1);
    expect(container.firstChild).not.toHaveAttribute('aria-busy');
  });

  it('続きが無ければ監視を止め、終端表示を出す', () => {
    render(<InfiniteScroll hasMore={false} onLoadMore={() => {}} endMessage="おわり" />);
    expect(live()).toHaveLength(0);
    expect(screen.getByText('おわり')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('手動ボタンで onLoadMore を呼ぶ', () => {
    const onLoadMore = vi.fn();
    render(<InfiniteScroll hasMore onLoadMore={onLoadMore} moreLabel="つづき" />);
    fireEvent.click(screen.getByRole('button', { name: 'つづき' }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('disabled では監視もボタンも止まる', () => {
    const { container } = render(<InfiniteScroll hasMore disabled onLoadMore={() => {}} />);
    expect(live()).toHaveLength(0);
    expect(container.firstChild).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
  });

  it('読み込み中・disabled のボタンを押しても onLoadMore を呼ばない', () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<InfiniteScroll hasMore loading onLoadMore={onLoadMore} />);
    fireEvent.click(screen.getByRole('button'));
    rerender(<InfiniteScroll hasMore disabled onLoadMore={onLoadMore} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('ボタンは role="status" の外にあり、読み込み中の告知だけが status に入る', () => {
    render(<InfiniteScroll hasMore loading onLoadMore={() => {}} />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('読み込み中…');
    expect(status).not.toContainElement(screen.getByRole('button'));
  });

  it('ボタンにフォーカスして押し、loading にしてもフォーカスが body に落ちない', () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<InfiniteScroll hasMore onLoadMore={onLoadMore} />);
    const button = screen.getByRole('button', { name: 'もっと読む' });
    button.focus();
    fireEvent.click(button);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(<InfiniteScroll hasMore loading onLoadMore={onLoadMore} />);
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'もっと読む' }));
  });

  it('ボタンにフォーカスしたまま終端になると、フォーカスが状態表示へ移る', () => {
    const { rerender } = render(<InfiniteScroll hasMore onLoadMore={() => {}} endMessage="おわり" />);
    screen.getByRole('button').focus();
    rerender(<InfiniteScroll hasMore={false} onLoadMore={() => {}} endMessage="おわり" />);
    expect(document.activeElement).toBe(screen.getByRole('status'));
  });

  it('scrollable では region・tabindex・root を持ち、rootMargin を渡す', () => {
    render(<InfiniteScroll hasMore scrollable label="一覧" rootMargin="120px" onLoadMore={() => {}} />);
    const region = screen.getByRole('region', { name: '一覧' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveAttribute('data-scrollable');
    expect(first().options?.root).toBe(region);
    expect(first().options?.rootMargin).toBe('120px');
  });

  it('既定では画面側を見て（root なし）、region にならない', () => {
    render(<InfiniteScroll hasMore onLoadMore={() => {}} />);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(first().options?.root).toBeNull();
  });

  it('IntersectionObserver が無い環境でも手動ボタンで読み込める', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const onLoadMore = vi.fn();
    render(<InfiniteScroll hasMore onLoadMore={onLoadMore} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onLoadMore).toHaveBeenCalled();
  });

  it('アンマウントで監視を解除する', () => {
    const { unmount } = render(<InfiniteScroll hasMore onLoadMore={() => {}} />);
    const o = first();
    unmount();
    expect(o.disconnected).toBe(true);
  });
});
