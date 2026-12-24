import { fireEvent, render, screen } from '@testing-library/react';
import { VirtualScroll } from './VirtualScroll';

const renderItem = (i: number) => <span>行{i}</span>;

describe('VirtualScroll', () => {
  it('窓に見える分（と余白の分）だけを描き、全体の高さは総数ぶん確保する', () => {
    const { container } = render(
      <VirtualScroll count={1000} itemHeight={20} height={100} overscan={2} renderItem={renderItem} label="大きな一覧" />,
    );
    const region = screen.getByRole('region', { name: '大きな一覧' });
    expect(region).toHaveClass('rgu-virtualscroll');
    expect(region).toHaveAttribute('tabindex', '0');
    // 100/20 = 5 items + 2 lower overscan
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    expect(container.querySelector('.rgu-virtualscroll__list')).toHaveStyle({ height: '20000px' });
    expect(screen.getByText('行0')).toBeInTheDocument();
    expect(screen.queryByText('行50')).toBeNull();
  });

  it('スクロールすると範囲が移り、位置と総数を aria で伝える', () => {
    render(<VirtualScroll count={1000} itemHeight={20} height={100} overscan={0} renderItem={renderItem} />);
    const region = screen.getByRole('region');
    fireEvent.scroll(region, { target: { scrollTop: 2000 } });
    expect(screen.queryByText('行0')).toBeNull();
    const item = screen.getByText('行100').closest('[role="listitem"]')!;
    expect(item).toHaveAttribute('aria-posinset', '101');
    expect(item).toHaveAttribute('aria-setsize', '1000');
    expect(item).toHaveStyle({ top: '2000px', height: '20px' });
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('末尾付近では総数を超えて描かない', () => {
    render(<VirtualScroll count={10} itemHeight={20} height={100} overscan={3} renderItem={renderItem} />);
    fireEvent.scroll(screen.getByRole('region'), { target: { scrollTop: 100 } });
    expect(screen.getByText('行9')).toBeInTheDocument();
    expect(screen.queryByText('行10')).toBeNull();
  });

  it('件数 0 でも崩れない', () => {
    render(<VirtualScroll count={0} itemHeight={20} height={100} renderItem={renderItem} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('範囲が変わったときだけ onRangeChange を呼び、onScroll も通す', () => {
    const onRangeChange = vi.fn();
    const onScroll = vi.fn();
    render(
      <VirtualScroll
        count={100}
        itemHeight={20}
        height={100}
        overscan={0}
        renderItem={renderItem}
        onRangeChange={onRangeChange}
        onScroll={onScroll}
      />,
    );
    expect(onRangeChange).toHaveBeenLastCalledWith(0, 5);
    fireEvent.scroll(screen.getByRole('region'), { target: { scrollTop: 1 } });
    expect(onRangeChange).toHaveBeenLastCalledWith(0, 6);
    const calls = onRangeChange.mock.calls.length;
    fireEvent.scroll(screen.getByRole('region'), { target: { scrollTop: 5 } });
    expect(onRangeChange).toHaveBeenCalledTimes(calls);
    fireEvent.scroll(screen.getByRole('region'), { target: { scrollTop: 40 } });
    expect(onRangeChange).toHaveBeenLastCalledWith(2, 7);
    expect(onScroll).toHaveBeenCalledTimes(3);
  });

  it('getKey で key を指定でき、className と style を引き継ぐ', () => {
    render(
      <VirtualScroll
        count={3}
        itemHeight={20}
        height={100}
        renderItem={renderItem}
        getKey={(i) => `k${i}`}
        className="x"
        style={{ width: 200 }}
      />,
    );
    const region = screen.getByRole('region');
    expect(region).toHaveClass('x');
    expect(region).toHaveStyle({ width: '200px', height: '100px' });
  });
});
