import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { TimePicker } from './TimePicker';

const hourList = () => screen.getByRole('listbox', { name: '時' });
const minuteList = () => screen.getByRole('listbox', { name: '分' });
const selected = (list: HTMLElement) => within(list).queryByRole('option', { selected: true });

describe('TimePicker', () => {
  it('時（00〜23）と分（00〜59）の段を持ち、既定値が選ばれる', () => {
    const { container } = render(<TimePicker label="じこく" defaultValue="09:30" />);
    expect(container.firstElementChild).toHaveClass('rgu-timepicker');
    expect(screen.getByRole('group', { name: 'じこく' })).toBeInTheDocument();
    expect(within(hourList()).getAllByRole('option')).toHaveLength(24);
    expect(within(minuteList()).getAllByRole('option')).toHaveLength(60);
    expect(selected(hourList())).toHaveTextContent('09');
    expect(selected(minuteList())).toHaveTextContent('30');
  });

  it('未選択から始められ、段にはタブ停止が 1 つずつだけある', () => {
    render(<TimePicker />);
    expect(selected(hourList())).toBeNull();
    const stops = (list: HTMLElement) => within(list).getAllByRole('option').filter((o) => o.tabIndex === 0);
    expect(stops(hourList())).toHaveLength(1);
    expect(stops(minuteList())).toHaveLength(1);
  });

  it('クリックで選ぶと HH:MM で通知され、片方が未選択なら 00 で補う', () => {
    const onValueChange = vi.fn();
    render(<TimePicker onValueChange={onValueChange} />);
    fireEvent.click(within(hourList()).getByText('14'));
    expect(onValueChange).toHaveBeenLastCalledWith('14:00');
    fireEvent.click(within(minuteList()).getByText('45'));
    expect(onValueChange).toHaveBeenLastCalledWith('14:45');
  });

  it('キーボード: ↑↓ で選択が追従し、Home/End で端へ、端を越えない', () => {
    const onValueChange = vi.fn();
    render(<TimePicker defaultValue="09:30" onValueChange={onValueChange} />);
    const option = selected(hourList())!;
    option.focus();
    fireEvent.keyDown(option, { key: 'ArrowDown' });
    expect(selected(hourList())).toHaveTextContent('10');
    expect(document.activeElement).toHaveTextContent('10');
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    fireEvent.keyDown(document.activeElement!, { key: 'End' });
    expect(selected(hourList())).toHaveTextContent('23');
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(selected(hourList())).toHaveTextContent('23');
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(selected(hourList())).toHaveTextContent('00');
    expect(onValueChange).toHaveBeenLastCalledWith('00:30');
  });

  it('キーボード: ←→ で段を移る', () => {
    render(<TimePicker defaultValue="09:30" />);
    const hour = selected(hourList())!;
    hour.focus();
    fireEvent.keyDown(hour, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(selected(minuteList()));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(selected(hourList()));
  });

  it('minuteStep で分の刻みが変わる', () => {
    render(<TimePicker minuteStep={15} />);
    expect(within(minuteList()).getAllByRole('option').map((o) => o.textContent)).toEqual(['00', '15', '30', '45']);
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState<string | null>('01:00');
      return (
        <>
          <TimePicker value={v} onValueChange={setV} />
          <output>{v}</output>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.click(within(minuteList()).getByText('20'));
    expect(screen.getByRole('status')).toHaveTextContent('01:20');
    expect(selected(minuteList())).toHaveTextContent('20');
  });

  it('disabled: 操作できず、フォーカス対象にもならない', () => {
    const onValueChange = vi.fn();
    render(<TimePicker disabled defaultValue="09:30" onValueChange={onValueChange} />);
    fireEvent.click(within(hourList()).getByText('12'));
    fireEvent.keyDown(selected(hourList())!, { key: 'ArrowDown' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(within(hourList()).getAllByRole('option').every((o) => o.tabIndex === -1)).toBe(true);
  });
});
