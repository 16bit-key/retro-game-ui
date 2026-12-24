import { act, fireEvent, render, screen } from '@testing-library/react';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('初期は隠れており、対象に aria-describedby が付く', () => {
    render(
      <Tooltip content="せつめい">
        <button>対象</button>
      </Tooltip>,
    );
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(tip).toHaveAttribute('hidden');
    expect(screen.getByText('対象').getAttribute('aria-describedby')).toBe(tip.id);
  });

  it('既存の aria-describedby を保ったまま追加する', () => {
    render(
      <Tooltip content="せつめい">
        <button aria-describedby="other">対象</button>
      </Tooltip>,
    );
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(screen.getByText('対象').getAttribute('aria-describedby')).toBe(`other ${tip.id}`);
  });

  it('ホバーで遅延後に出て、離れると消える', () => {
    vi.useFakeTimers();
    render(
      <Tooltip content="せつめい" delay={500}>
        <button>対象</button>
      </Tooltip>,
    );
    const wrap = screen.getByText('対象').parentElement!;
    fireEvent.mouseEnter(wrap);
    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('tooltip')).toHaveTextContent('せつめい');
    fireEvent.mouseLeave(wrap);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('delay=0 ならフォーカスですぐ出て、Esc とブラーで消える', () => {
    render(
      <Tooltip content="せつめい" delay={0}>
        <button>対象</button>
      </Tooltip>,
    );
    const button = screen.getByText('対象');
    fireEvent.focus(button);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.focus(button);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.blur(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('placement を反映する', () => {
    render(
      <Tooltip content="x" placement="bottom">
        <button>対象</button>
      </Tooltip>,
    );
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute('data-placement', 'bottom');
  });
});
