import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { useState } from 'react';
import { DatePicker } from './DatePicker';
import type { DateRange } from './DatePicker';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 22, 12, 0, 0));
});
afterEach(() => vi.useRealTimers());

const day = (d: number, month = 12) => screen.getByRole('button', { name: `2026年${month}月${d}日` });

describe('DatePicker', () => {
  it('今月を表示し、今日に aria-current=date が付く', () => {
    const { container } = render(<DatePicker aria-label="ひづけ" />);
    expect(container.firstElementChild).toHaveClass('rgu-datepicker');
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
    expect(day(22)).toHaveAttribute('aria-current', 'date');
    expect(day(21)).not.toHaveAttribute('aria-current');
  });

  it('日をクリックして選ぶ（非制御）。選択日は aria-selected', () => {
    const onValueChange = vi.fn();
    render(<DatePicker onValueChange={onValueChange} />);
    fireEvent.click(day(15));
    expect(onValueChange).toHaveBeenCalledWith('2026-12-15');
    expect(day(15).closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(day(16).closest('td')).toHaveAttribute('aria-selected', 'false');
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState<string | null>('2026-12-03');
      return (
        <>
          <DatePicker value={v} onValueChange={setV} />
          <output>{v}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(day(3).closest('td')).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(day(9));
    expect(screen.getByRole('status')).toHaveTextContent('2026-12-09');
    expect(day(3).closest('td')).toHaveAttribute('aria-selected', 'false');
  });

  it('値のある月を最初に開く', () => {
    render(<DatePicker defaultValue="2027-03-10" />);
    expect(screen.getByText('2027年3月')).toBeInTheDocument();
  });

  it('前後ボタンで月移動する', () => {
    render(<DatePicker />);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(screen.getByText('2027年1月')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '前へ' }));
    fireEvent.click(screen.getByRole('button', { name: '前へ' }));
    expect(screen.getByText('2026年11月')).toBeInTheDocument();
  });

  it('キーボード: 矢印で日を移り、月をまたぐと月も移る。PageUp/Down で月移動', () => {
    render(<DatePicker />);
    act(() => day(1).focus());
    fireEvent.keyDown(day(1), { key: 'ArrowLeft' });
    expect(screen.getByText('2026年11月')).toBeInTheDocument();
    expect(document.activeElement).toBe(day(30, 11));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
    expect(document.activeElement).toBe(day(7));
    fireEvent.keyDown(document.activeElement!, { key: 'PageDown' });
    expect(screen.getByText('2027年1月')).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '2027年1月7日' }));
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '2027年1月3日' }));
    fireEvent.keyDown(document.activeElement!, { key: 'End' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '2027年1月9日' }));
  });

  it('タブ停止は 1 つだけ（選択日があればそこ、無ければ今日）', () => {
    const { unmount } = render(<DatePicker />);
    const stops = () => screen.getAllByRole('button').filter((b) => b.tabIndex === 0 && b.hasAttribute('data-date'));
    expect(stops()).toEqual([day(22)]);
    unmount();
    render(<DatePicker defaultValue="2026-12-05" />);
    expect(stops()).toEqual([day(5)]);
  });

  it('min／max の範囲外は選べない', () => {
    const onValueChange = vi.fn();
    render(<DatePicker min="2026-12-10" max="2026-12-20" onValueChange={onValueChange} />);
    fireEvent.click(day(9));
    fireEvent.click(day(21));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(day(9)).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(day(10));
    expect(onValueChange).toHaveBeenCalledWith('2026-12-10');
  });

  it('範囲選択: 1 回目で開始、2 回目で終了。逆順なら入れ替わり、3 回目でやり直し', () => {
    const onValueChange = vi.fn();
    render(<DatePicker range onValueChange={onValueChange} />);
    fireEvent.click(day(10));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: null });
    fireEvent.click(day(5));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-05', end: '2026-12-10' });
    expect(day(7).closest('td')).toHaveAttribute('data-in-range', 'true');
    expect(day(5).closest('td')).toHaveAttribute('data-range-start', 'true');
    expect(day(10).closest('td')).toHaveAttribute('data-range-end', 'true');
    fireEvent.click(day(20));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-20', end: null });
  });

  it('範囲選択（制御）', () => {
    function Controlled() {
      const [v, setV] = useState<DateRange>({ start: '2026-12-02', end: '2026-12-04' });
      return <DatePicker range value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    expect(day(3).closest('td')).toHaveAttribute('data-in-range', 'true');
    fireEvent.click(day(12));
    expect(day(3).closest('td')).not.toHaveAttribute('data-in-range');
    expect(day(12).closest('td')).toHaveAttribute('aria-selected', 'true');
  });

  it('見出しで月→年へ粗くでき、年・月を選ぶと日へ降りる', () => {
    render(<DatePicker />);
    fireEvent.click(screen.getByRole('button', { name: '2026年12月' }));
    expect(screen.getByRole('button', { name: '12月' })).toHaveAttribute('data-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: '2026年' }));
    expect(screen.getByText('2016〜2027年')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2025' }));
    fireEvent.click(screen.getByRole('button', { name: '3月' }));
    expect(screen.getByText('2025年3月')).toBeInTheDocument();
  });

  it('view=month: 月だけを選び、値は YYYY-MM', () => {
    const onValueChange = vi.fn();
    render(<DatePicker view="month" onValueChange={onValueChange} />);
    expect(screen.getAllByRole('button', { name: /月$/ })).toHaveLength(12);
    fireEvent.click(screen.getByRole('button', { name: '5月' }));
    expect(onValueChange).toHaveBeenCalledWith('2026-05');
    expect(screen.getByRole('button', { name: '5月' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(screen.getByText('2027年')).toBeInTheDocument();
  });

  it('view=year: 年だけを選び、値は YYYY', () => {
    const onValueChange = vi.fn();
    render(<DatePicker view="year" defaultValue="2024" onValueChange={onValueChange} />);
    expect(screen.getByRole('button', { name: '2024' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '2020' }));
    expect(onValueChange).toHaveBeenCalledWith('2020');
    expect(screen.queryByRole('button', { name: '2020〜2031年' })).toBeNull();
  });

  it('月・年グリッドも矢印キーで移動できる', () => {
    render(<DatePicker view="month" />);
    const jan = screen.getByRole('button', { name: '1月' });
    act(() => jan.focus());
    fireEvent.keyDown(jan, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '2月' }));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '5月' }));
  });

  it('曜日見出し・週の始まりを props で変えられる', () => {
    render(<DatePicker weekStart={1} weekdays={['S', 'M', 'T', 'W', 'T', 'F', 'S']} />);
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
  });

  it('disabled: 選べず、移動ボタンも押せない', () => {
    const onValueChange = vi.fn();
    render(<DatePicker disabled onValueChange={onValueChange} />);
    fireEvent.click(day(10));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '次へ' })).toBeDisabled();
  });
});
