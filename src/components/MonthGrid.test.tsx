import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { MonthGrid } from './MonthGrid';
import { readCss } from '../test/readCss';

const dec = { year: 2026, month: 12 };
const cell = (date: string) => document.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)!;

describe('MonthGrid', () => {
  it('grid の中に 7 列の曜日見出しと 6 週ぶんの日付セルを並べる', () => {
    const { container } = render(<MonthGrid aria-label="こよみ" defaultMonth={dec} />);
    expect(container.firstElementChild).toHaveClass('rgu-month-grid');
    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['日', '月', '火', '水', '木', '金', '土']);
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
    // 2026-12-01 is a Tuesday (weeks start on Sunday).
    expect(screen.getAllByRole('gridcell')[2]).toContainElement(cell('2026-12-01'));
  });

  it('weekStartsOn で週の始まりを変えられる', () => {
    render(<MonthGrid defaultMonth={dec} weekStartsOn={1} />);
    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('月');
    expect(screen.getAllByRole('gridcell')[1]).toContainElement(cell('2026-12-01'));
  });

  it('前後の月の日は data-outside で区別する', () => {
    render(<MonthGrid defaultMonth={dec} />);
    expect(cell('2026-11-30')).toHaveAttribute('data-outside');
    expect(cell('2026-12-01')).not.toHaveAttribute('data-outside');
  });

  it('セルに件数と短いラベルを載せる（件数 0 は出さない）', () => {
    render(
      <MonthGrid
        defaultMonth={dec}
        items={{ '2026-12-05': { count: 3, label: 'さんぽ' }, '2026-12-06': { count: 0 } }}
      />,
    );
    expect(cell('2026-12-05')).toHaveTextContent('5');
    expect(cell('2026-12-05').querySelector('.rgu-month-grid__count')).toHaveTextContent('3');
    expect(cell('2026-12-05').querySelector('.rgu-month-grid__label')).toHaveTextContent('さんぽ');
    expect(cell('2026-12-06').querySelector('.rgu-month-grid__count')).toBeNull();
  });

  it('非制御: 前月／翌月ボタンで表示月が変わり、onMonthChange が呼ばれる（年またぎ含む）', () => {
    const onMonthChange = vi.fn();
    render(<MonthGrid defaultMonth={dec} onMonthChange={onMonthChange} />);
    fireEvent.click(screen.getByRole('button', { name: '次の月' }));
    expect(screen.getByText('2027年1月')).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenLastCalledWith({ year: 2027, month: 1 });
    fireEvent.click(screen.getByRole('button', { name: '前の月' }));
    fireEvent.click(screen.getByRole('button', { name: '前の月' }));
    expect(screen.getByText('2026年11月')).toBeInTheDocument();
  });

  it('制御（月）: month の持ち主は利用側で、通知だけでは表示が変わらない', () => {
    const onMonthChange = vi.fn();
    render(<MonthGrid month={dec} onMonthChange={onMonthChange} />);
    fireEvent.click(screen.getByRole('button', { name: '次の月' }));
    expect(onMonthChange).toHaveBeenCalledWith({ year: 2027, month: 1 });
    expect(screen.getByText('2026年12月')).toBeInTheDocument();
  });

  it('非制御: クリックでセルが選択され、onSelect が日付で呼ばれる', () => {
    const onSelect = vi.fn();
    render(<MonthGrid defaultMonth={dec} onSelect={onSelect} />);
    fireEvent.click(cell('2026-12-10'));
    expect(onSelect).toHaveBeenCalledWith('2026-12-10');
    expect(cell('2026-12-10')).toHaveAttribute('aria-current', 'date');
    expect(cell('2026-12-10').closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true');
  });

  it('制御（選択）: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState('2026-12-03');
      return <MonthGrid defaultMonth={dec} value={v} onSelect={setV} />;
    }
    render(<Controlled />);
    expect(cell('2026-12-03')).toHaveAttribute('aria-current', 'date');
    fireEvent.click(cell('2026-12-04'));
    expect(cell('2026-12-04')).toHaveAttribute('aria-current', 'date');
    expect(cell('2026-12-03')).not.toHaveAttribute('aria-current');
  });

  it('月の初期値は選択日の月になる', () => {
    render(<MonthGrid defaultValue="2027-03-15" />);
    expect(screen.getByText('2027年3月')).toBeInTheDocument();
  });

  it('矢印キーで日を移動し、月をまたぐと表示月も動く', () => {
    render(<MonthGrid defaultMonth={dec} defaultValue="2026-12-31" />);
    cell('2026-12-31').focus();
    fireEvent.keyDown(cell('2026-12-31'), { key: 'ArrowRight' });
    expect(screen.getByText('2027年1月')).toBeInTheDocument();
    expect(cell('2027-01-01')).toHaveFocus();
    fireEvent.keyDown(cell('2027-01-01'), { key: 'ArrowDown' });
    expect(cell('2027-01-08')).toHaveFocus();
    fireEvent.keyDown(cell('2027-01-08'), { key: 'Home' });
    expect(cell('2027-01-03')).toHaveFocus();
    fireEvent.keyDown(cell('2027-01-03'), { key: 'End' });
    expect(cell('2027-01-09')).toHaveFocus();
  });

  it('PageDown で翌月の同じ日（なければ月末）へ移る', () => {
    render(<MonthGrid defaultMonth={{ year: 2027, month: 1 }} defaultValue="2027-01-31" />);
    cell('2027-01-31').focus();
    fireEvent.keyDown(cell('2027-01-31'), { key: 'PageDown' });
    expect(screen.getByText('2027年2月')).toBeInTheDocument();
    expect(cell('2027-02-28')).toHaveFocus();
  });

  it('Tab で入れるセルは 1 つだけ（選択日、なければ月初）', () => {
    render(<MonthGrid defaultMonth={dec} defaultValue="2026-12-10" />);
    expect(document.querySelectorAll('.rgu-month-grid__cell[tabindex="0"]')).toHaveLength(1);
    expect(cell('2026-12-10')).toHaveAttribute('tabindex', '0');
  });

  it('isDateDisabled の日は選べない', () => {
    const onSelect = vi.fn();
    render(<MonthGrid defaultMonth={dec} onSelect={onSelect} isDateDisabled={(d) => d === '2026-12-25'} />);
    expect(cell('2026-12-25')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(cell('2026-12-25'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('矢印キーで無効日へ移ってもフォーカスは外れず、次のキーも届く', () => {
    const onSelect = vi.fn();
    render(<MonthGrid defaultMonth={dec} defaultValue="2026-12-30" onSelect={onSelect} isDateDisabled={(d) => d === '2026-12-31'} />);
    cell('2026-12-30').focus();
    fireEvent.keyDown(cell('2026-12-30'), { key: 'ArrowRight' });
    expect(cell('2026-12-31')).toHaveFocus();
    expect(cell('2026-12-31')).toHaveAttribute('tabindex', '0');
    expect(document.querySelectorAll('.rgu-month-grid__cell[tabindex="0"]')).toHaveLength(1);
    // A disabled day is not selected.
    fireEvent.keyDown(cell('2026-12-31'), { key: 'Enter' });
    fireEvent.click(cell('2026-12-31'));
    expect(onSelect).not.toHaveBeenCalled();
    // Operations can continue.
    fireEvent.keyDown(cell('2026-12-31'), { key: 'ArrowLeft' });
    expect(cell('2026-12-30')).toHaveFocus();
  });

  it('Home/End・PageUp・上下矢印の移動先が無効日でもフォーカスが残る', () => {
    render(
      <MonthGrid
        defaultMonth={dec}
        defaultValue="2026-12-10"
        isDateDisabled={(d) => ['2026-12-12', '2026-11-10', '2026-12-17'].includes(d)}
      />,
    );
    cell('2026-12-10').focus();
    fireEvent.keyDown(cell('2026-12-10'), { key: 'End' }); // 12/12 (Saturday, disabled)
    expect(cell('2026-12-12')).toHaveFocus();
    fireEvent.keyDown(cell('2026-12-12'), { key: 'Home' }); // 12/6
    expect(cell('2026-12-06')).toHaveFocus();
    fireEvent.keyDown(cell('2026-12-06'), { key: 'ArrowDown' }); // 12/13
    fireEvent.keyDown(cell('2026-12-13'), { key: 'ArrowDown' }); // 12/20
    fireEvent.keyDown(cell('2026-12-20'), { key: 'ArrowUp' }); // 12/13
    fireEvent.keyDown(cell('2026-12-13'), { key: 'ArrowUp' }); // 12/6
    fireEvent.keyDown(cell('2026-12-06'), { key: 'ArrowRight' }); // 12/7
    fireEvent.keyDown(cell('2026-12-07'), { key: 'ArrowDown' }); // 12/14
    fireEvent.keyDown(cell('2026-12-14'), { key: 'ArrowRight' }); // 12/15
    fireEvent.keyDown(cell('2026-12-15'), { key: 'ArrowRight' }); // 12/16
    fireEvent.keyDown(cell('2026-12-16'), { key: 'ArrowRight' }); // 12/17 (disabled)
    expect(cell('2026-12-17')).toHaveFocus();
    fireEvent.keyDown(cell('2026-12-17'), { key: 'ArrowLeft' });
    expect(cell('2026-12-16')).toHaveFocus();
    // Moves to the same day of the previous month (11/10, disabled).
    fireEvent.keyDown(cell('2026-12-16'), { key: 'ArrowUp' }); // 12/9
    fireEvent.keyDown(cell('2026-12-09'), { key: 'ArrowRight' }); // 12/10
    fireEvent.keyDown(cell('2026-12-10'), { key: 'PageUp' });
    expect(cell('2026-11-10')).toHaveFocus();
    expect(screen.getByText('2026年11月')).toBeInTheDocument();
  });

  it('制御モードで月変更が無視されても、後の再描画でフォーカスを奪わない', () => {
    const { rerender } = render(<MonthGrid month={dec} defaultValue="2026-12-31" onMonthChange={() => {}} />);
    cell('2026-12-31').focus();
    fireEvent.keyDown(cell('2026-12-31'), { key: 'ArrowRight' }); // 1/1 is not in the displayed month
    (document.activeElement as HTMLElement).blur();
    rerender(<MonthGrid month={dec} defaultValue="2026-12-31" onMonthChange={() => {}} aria-label="再描画" />);
    expect(document.body).toHaveFocus();
  });

  it('disabled: セルも前後ボタンも無効', () => {
    render(<MonthGrid defaultMonth={dec} disabled />);
    expect(screen.getByRole('grid')).toHaveAttribute('aria-disabled', 'true');
    expect(cell('2026-12-10')).toBeDisabled();
    expect(screen.getByRole('button', { name: '次の月' })).toBeDisabled();
  });

  it('CSS は全セルの様式をトークン経由で持つ', () => {
    const css = readCss('components/month-grid.css');
    expect(css).toContain('.rgu-month-grid__cell');
    expect(css).toContain("[aria-current='date']");
  });
});
