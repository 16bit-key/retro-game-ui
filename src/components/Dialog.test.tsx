import { act, fireEvent, render, screen } from '@testing-library/react';
import { Dialog } from './Dialog';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const dialogCss = readCss('components/dialog.css');

const textEl = () => document.querySelector('.rgu-dialog__text') as HTMLElement;
const tick = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe('Dialog', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('全文を aria-label に持ち、逐次表示のテキストは aria-hidden', () => {
    render(<Dialog text="ゆうしゃが あらわれた" />);
    const root = screen.getByLabelText('ゆうしゃが あらわれた');
    expect(root).toHaveClass('rgu-dialog');
    expect(textEl()).toHaveAttribute('aria-hidden', 'true');
    expect(textEl().textContent).toBe('');
  });

  it('speed ごとに 1 文字ずつ表示され、完了で onComplete が 1 回呼ばれ送り印が出る', () => {
    const onComplete = vi.fn();
    render(<Dialog text="abc" speed={10} onComplete={onComplete} />);
    tick(10);
    expect(textEl().textContent).toBe('a');
    tick(10);
    expect(textEl().textContent).toBe('ab');
    expect(document.querySelector('.rgu-dialog__next')).toBeNull();
    tick(10);
    expect(textEl().textContent).toBe('abc');
    expect(onComplete).toHaveBeenCalledTimes(1);
    const next = document.querySelector('.rgu-dialog__next');
    expect(next).toHaveAttribute('aria-hidden', 'true');
    tick(1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('既定の speed は 30ms', () => {
    render(<Dialog text="ab" />);
    tick(29);
    expect(textEl().textContent).toBe('');
    tick(1);
    expect(textEl().textContent).toBe('a');
  });

  it('表示途中のクリックで残りを一括表示し、onComplete が 1 回呼ばれる', () => {
    const onComplete = vi.fn();
    render(<Dialog text="abcdef" speed={10} onComplete={onComplete} />);
    tick(20);
    fireEvent.click(screen.getByRole('group'));
    expect(textEl().textContent).toBe('abcdef');
    expect(document.querySelector('.rgu-dialog__next')).not.toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
    tick(1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('表示途中の Enter／Space でも一括表示する', () => {
    render(<Dialog text="abcdef" speed={10} />);
    fireEvent.keyDown(screen.getByRole('group'), { key: 'Enter' });
    expect(textEl().textContent).toBe('abcdef');

    document.body.innerHTML = '';
    render(<Dialog text="xyz" speed={10} />);
    fireEvent.keyDown(screen.getByRole('group'), { key: ' ' });
    expect(textEl().textContent).toBe('xyz');
  });

  it('text が変わると 0 文字から表示し直し、再度 onComplete が呼ばれる', () => {
    const onComplete = vi.fn();
    const { rerender } = render(<Dialog text="ab" speed={10} onComplete={onComplete} />);
    tick(20);
    expect(onComplete).toHaveBeenCalledTimes(1);
    rerender(<Dialog text="cde" speed={10} onComplete={onComplete} />);
    expect(textEl().textContent).toBe('');
    expect(document.querySelector('.rgu-dialog__next')).toBeNull();
    tick(10);
    expect(textEl().textContent).toBe('c');
    tick(20);
    expect(textEl().textContent).toBe('cde');
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it('アンマウント時に interval を破棄する', () => {
    const { unmount } = render(<Dialog text="abc" speed={10} />);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('完了後は interval が残らない', () => {
    render(<Dialog text="ab" speed={10} />);
    tick(20);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + dialogCss);
    render(
      <ThemeProvider>
        <Dialog text="a" />
      </ThemeProvider>,
    );
    const root = screen.getByRole('group');
    expect(resolveToken(root, '--rgu-dialog-next-content')).toBe("'\\25BC'");
    expect(resolveToken(root, '--rgu-dialog-next-blink-duration')).toBe('1s');
  });
});
