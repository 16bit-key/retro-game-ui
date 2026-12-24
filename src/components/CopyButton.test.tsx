import { act, fireEvent, render, screen } from '@testing-library/react';
import { CopyButton } from './CopyButton';

const setClipboard = (writeText: unknown) => {
  Object.defineProperty(navigator, 'clipboard', { value: writeText === undefined ? undefined : { writeText }, configurable: true });
};

afterEach(() => {
  vi.useRealTimers();
  setClipboard(undefined);
});

describe('CopyButton', () => {
  it('通常時は label を表示し、Button の様式を共有する', () => {
    render(<CopyButton value="abc" />);
    const btn = screen.getByRole('button');
    expect(btn).toHaveClass('rgu-button', 'rgu-copy-button');
    expect(btn).toHaveAttribute('data-state', 'idle');
    expect(btn).toHaveTextContent('コピー');
  });

  it('押すと value をクリップボードへ書き、コピー済みの表示に変わる', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    const onCopy = vi.fn();
    render(<CopyButton value="abc" onCopy={onCopy} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(writeText).toHaveBeenCalledWith('abc');
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'copied');
    expect(screen.getByRole('button')).toHaveTextContent('コピー済み');
    expect(onCopy).toHaveBeenCalledWith({ value: 'abc', ok: true });
  });

  it('一定時間後に元の表示へ戻る', async () => {
    vi.useFakeTimers();
    setClipboard(vi.fn().mockResolvedValue(undefined));
    render(<CopyButton value="abc" resetDelay={1000} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'copied');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'idle');
  });

  it('クリップボードが使えない環境では失敗表示に倒す', async () => {
    setClipboard(undefined);
    const onCopy = vi.fn();
    render(<CopyButton value="abc" onCopy={onCopy} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'failed');
    expect(screen.getByRole('button')).toHaveTextContent('コピーできません');
    expect(onCopy).toHaveBeenCalledWith({ value: 'abc', ok: false });
  });

  it('書き込みが拒否されたときも失敗表示になる', async () => {
    setClipboard(vi.fn().mockRejectedValue(new Error('denied')));
    render(<CopyButton value="abc" />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'failed');
  });

  it('表示文言を差し替えられる', async () => {
    setClipboard(vi.fn().mockResolvedValue(undefined));
    render(<CopyButton value="abc" label="写す" copiedLabel="写した" />);
    expect(screen.getByRole('button')).toHaveTextContent('写す');
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(screen.getByRole('button')).toHaveTextContent('写した');
  });
});
