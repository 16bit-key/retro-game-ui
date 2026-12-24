import { act, fireEvent, render, screen } from '@testing-library/react';
import { Carousel } from './Carousel';

const slides = ['一枚目', '二枚目', '三枚目'];
const shown = () => slides.filter((s) => screen.queryByText(s)?.closest('[hidden]') === null && screen.queryByText(s));

describe('Carousel', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('carousel の group と、現在の 1 枚だけを表示する', () => {
    const { container } = render(<Carousel aria-label="しょうかい" items={slides} />);
    expect(container.firstElementChild).toHaveClass('rgu-carousel');
    expect(screen.getByRole('group', { name: 'しょうかい' })).toHaveAttribute('aria-roledescription', 'carousel');
    expect(shown()).toEqual(['一枚目']);
  });

  it('前後ボタンで送り、端では押せない', () => {
    const onIndexChange = vi.fn();
    render(<Carousel items={slides} onIndexChange={onIndexChange} />);
    expect(screen.getByRole('button', { name: '前へ' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(shown()).toEqual(['二枚目']);
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(screen.getByRole('button', { name: '次へ' })).toBeDisabled();
  });

  it('loop: 端から反対の端へ巡る', () => {
    render(<Carousel items={slides} loop />);
    fireEvent.click(screen.getByRole('button', { name: '前へ' }));
    expect(shown()).toEqual(['三枚目']);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(shown()).toEqual(['一枚目']);
  });

  it('点の位置表示: 現在を aria-current で示し、クリックで移る', () => {
    render(<Carousel items={slides} />);
    const dots = screen.getAllByRole('button', { name: /枚目へ/ });
    expect(dots).toHaveLength(3);
    expect(dots[0]).toHaveAttribute('aria-current', 'true');
    fireEvent.click(dots[2]!);
    expect(dots[2]).toHaveAttribute('aria-current', 'true');
    expect(shown()).toEqual(['三枚目']);
  });

  it('数字の位置表示', () => {
    render(<Carousel items={slides} indicator="numbers" defaultIndex={1} />);
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /枚目へ/ })).toBeNull();
  });

  it('制御モード: index に従い、押しても自動では変わらない', () => {
    const onIndexChange = vi.fn();
    render(<Carousel items={slides} index={0} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(shown()).toEqual(['一枚目']);
  });

  it('自動送りは既定でオフ。autoPlayMs を渡すと進み、ホバー中は止まる', () => {
    vi.useFakeTimers();
    const { rerender } = render(<Carousel items={slides} />);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(shown()).toEqual(['一枚目']);

    rerender(<Carousel data-testid="c" items={slides} autoPlayMs={1000} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(shown()).toEqual(['二枚目']);

    fireEvent.mouseEnter(screen.getByTestId('c'));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(shown()).toEqual(['二枚目']);

    fireEvent.mouseLeave(screen.getByTestId('c'));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(shown()).toEqual(['三枚目']);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    // After the last item, it returns to the first
    expect(shown()).toEqual(['一枚目']);
  });
});
