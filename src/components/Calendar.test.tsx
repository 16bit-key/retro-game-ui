import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { Calendar } from './Calendar';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 22, 12, 0, 0));
});
afterEach(() => vi.useRealTimers());

describe('Calendar', () => {
  it('今月の見出しと曜日見出し（日曜始まり）・日セルを描く', () => {
    const { container } = render(<Calendar />);
    expect(container.firstElementChild).toHaveClass('rgu-calendar');
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
    const heads = screen.getAllByRole('columnheader').map((h) => h.textContent);
    expect(heads).toEqual(['日', '月', '火', '水', '木', '金', '土']);
    expect(screen.getByRole('grid', { name: '2026年12月' })).toBeInTheDocument();
  });

  it('今日のセルに印が付く', () => {
    render(<Calendar defaultMonth="2026-12" />);
    const today = screen.getAllByRole('gridcell').filter((c) => c.getAttribute('data-today') === 'true');
    expect(today).toHaveLength(1);
    expect(today[0]).toHaveTextContent('22');
  });

  it('前後の月の日は outside 印が付き、showOutsideDays=false なら空になる', () => {
    const { rerender } = render(<Calendar defaultMonth="2026-12" />);
    // 2026-12-01 is a Tuesday. The week starts on Sunday, so the first 2 cells are November days
    const first = screen.getAllByRole('gridcell')[0]!;
    expect(first).toHaveAttribute('data-outside', 'true');
    expect(first).toHaveTextContent('29');
    rerender(<Calendar defaultMonth="2026-12" showOutsideDays={false} />);
    expect(screen.getAllByRole('gridcell')[0]).toBeEmptyDOMElement();
  });

  it('weekStart と weekdays を props で変えられる', () => {
    render(<Calendar defaultMonth="2026-12" weekStart={1} weekdays={['S', 'M', 'T', 'W', 'T', 'F', 'S']} />);
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
    // 12/1 is a Tuesday → with a Monday start, one day of the previous month comes first
    expect(screen.getAllByRole('gridcell')[0]).toHaveTextContent('30');
  });

  it('renderDay で日セルに任意の内容を置ける（日付情報が渡る）', () => {
    render(
      <Calendar
        defaultMonth="2026-12"
        renderDay={(d) => (
          <span data-testid="c">
            {d.date}:{d.outside ? 'out' : 'in'}
          </span>
        )}
      />,
    );
    const cells = screen.getAllByTestId('c');
    expect(cells[0]).toHaveTextContent('2026-11-29:out');
    expect(cells.some((c) => c.textContent === '2026-12-25:in')).toBe(true);
  });

  it('showNav で月移動できる（非制御）', () => {
    render(<Calendar defaultMonth="2026-12" showNav />);
    fireEvent.click(screen.getByRole('button', { name: '次の月' }));
    expect(screen.getByText('2027年1月')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '前の月' }));
    fireEvent.click(screen.getByRole('button', { name: '前の月' }));
    expect(screen.getByText('2026年11月')).toBeInTheDocument();
  });

  it('既定では月移動ボタンを出さない', () => {
    render(<Calendar />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('制御: month は利用側が持ち、onMonthChange に移動先が渡る', () => {
    const onMonthChange = vi.fn();
    render(<Calendar month="2026-12" showNav onMonthChange={onMonthChange} />);
    fireEvent.click(screen.getByRole('button', { name: '次の月' }));
    expect(onMonthChange).toHaveBeenCalledWith('2027-01');
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
  });

  it('選択の操作を持たない（セルはボタンにならない）', () => {
    render(<Calendar defaultMonth="2026-12" />);
    expect(within(screen.getByRole('grid')).queryByRole('button')).toBeNull();
  });
});
