import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { TimeGrid } from './TimeGrid';
import type { TimeGridColumn, TimeGridEvent } from './TimeGrid';

const columns: TimeGridColumn[] = [
  { key: 'a', label: 'スタジオA', sublabel: '3件' },
  { key: 'b', label: 'スタジオB' },
  { key: 'c', label: 'スタジオC' },
];

const events: TimeGridEvent[] = [
  { id: 'e1', column: 'a', start: 360, end: 420, label: '朝の番組', info: '2件', tone: 'accent' },
  { id: 'e2', column: 'a', start: 390, end: 450, label: '重なる番組' },
  { id: 'e3', column: 'b', start: 60, end: 120, label: '深夜の番組' },
  { id: 'e4', column: 'b', start: 600, end: 660, label: '昼の番組' },
];

const eventButton = (name: string) => screen.getByRole('button', { name: new RegExp(name) });

describe('TimeGrid', () => {
  it('列見出しと列グループ、予定のラベル・情報を描画する', () => {
    const { container } = render(<TimeGrid columns={columns} events={events} aria-label="番組表" />);
    expect(container.firstElementChild).toHaveClass('rgu-timegrid');
    expect(screen.getAllByRole('group', { name: /スタジオ/ })).toHaveLength(3);
    expect(screen.getByText('3件')).toBeInTheDocument();
    expect(eventButton('朝の番組')).toHaveTextContent('2件');
    expect(eventButton('朝の番組')).toHaveClass('rgu-timegrid__event--accent');
    expect(container.firstElementChild).toHaveAttribute('aria-label', '番組表');
  });

  it('時間の密度（1 分あたり px）で高さと位置が決まる', () => {
    render(<TimeGrid columns={columns} events={events} pxPerMinute={2} defaultZoom={1} />);
    const el = eventButton('朝の番組');
    expect(el.style.top).toBe('720px');
    expect(el.style.height).toBe('120px');
  });

  it('開始オフセットで表示範囲と時刻目盛りが変わり、前の時刻は翌日側に出る', () => {
    const { container } = render(<TimeGrid columns={columns} events={events} dayStart={300} dayLength={1440} />);
    const ticks = [...container.querySelectorAll('.rgu-timegrid__tick')].map((t) => t.textContent);
    expect(ticks[0]).toBe('05:00');
    expect(ticks).toHaveLength(24);
    expect(ticks[ticks.length - 1]).toBe('04:00');
    // 01:00 is treated as 25:00 → 20 hours after 05:00 = 1200 minutes × 1x
    expect(eventButton('深夜の番組').style.top).toBe('1200px');
    // 06:00 is the 60th minute
    expect(eventButton('朝の番組').style.top).toBe('60px');
  });

  it('表示範囲の外にある予定は出さず、範囲をまたぐ予定は切り詰める', () => {
    render(
      <TimeGrid
        columns={columns}
        events={[
          { id: 'x', column: 'a', start: 0, end: 30, label: '範囲の前' },
          { id: 'y', column: 'a', start: 540, end: 700, label: 'またぐ' },
        ]}
        dayStart={600}
        dayLength={60}
        defaultZoom={1}
      />,
    );
    // Times before the start offset fall on the next-day side (+1440), so they are out of range
    expect(screen.queryByText('範囲の前')).toBeNull();
    // 540 shifts to the next-day side and is out of range
    expect(screen.queryByText('またぐ')).toBeNull();
  });

  it('範囲の終端をまたぐ予定は切り詰める', () => {
    render(
      <TimeGrid
        columns={columns}
        events={[{ id: 'y', column: 'a', start: 630, end: 800, label: 'またぐ' }]}
        dayStart={600}
        dayLength={60}
        defaultZoom={1}
      />,
    );
    const el = eventButton('またぐ');
    expect(el.style.top).toBe('30px');
    expect(el.style.height).toBe('30px');
  });

  it('終了が開始オフセットちょうどの予定（23:00〜翌 05:00）も翌日の終端まで描画する', () => {
    render(
      <TimeGrid
        columns={columns}
        events={[{ id: 'n', column: 'a', start: 1380, end: 300, label: '最終枠' }]}
        dayStart={300}
        dayLength={1440}
        defaultZoom={1}
      />,
    );
    const el = eventButton('最終枠');
    // 23:00 is 18 hours after 05:00 = 1080 minutes. The end 05:00 is minute 1440 → height 360
    expect(el.style.top).toBe('1080px');
    expect(el.style.height).toBe('360px');
  });

  it('dayStart が 0 のとき、終了 0:00 の予定は日の終端まで描画し、長さ 0 の予定は出さない', () => {
    render(
      <TimeGrid
        columns={columns}
        events={[
          { id: 'm', column: 'a', start: 1380, end: 0, label: '深夜枠' },
          { id: 'z', column: 'a', start: 0, end: 0, label: '長さなし' },
        ]}
        defaultZoom={1}
      />,
    );
    expect(eventButton('深夜枠').style.height).toBe('60px');
    expect(screen.queryByText('長さなし')).toBeNull();
  });

  it('重なる予定は横に分け、重ならない予定は全幅', () => {
    render(<TimeGrid columns={columns} events={events} />);
    expect(eventButton('朝の番組').style.width).toBe('50%');
    expect(eventButton('朝の番組').style.left).toBe('0%');
    expect(eventButton('重なる番組').style.left).toBe('50%');
    expect(eventButton('昼の番組').style.width).toBe('100%');
  });

  it('ズーム段階の既定は 1 倍に最も近い段階で、－／＋で切り替わり端で無効になる', () => {
    render(<TimeGrid columns={columns} events={events} zoomLevels={[0.5, 1, 2]} />);
    expect(screen.getByText('×1')).toBeInTheDocument();
    expect(eventButton('朝の番組').style.height).toBe('60px');
    fireEvent.click(screen.getByRole('button', { name: 'ズームイン' }));
    expect(screen.getByText('×2')).toBeInTheDocument();
    expect(eventButton('朝の番組').style.height).toBe('120px');
    expect(screen.getByRole('button', { name: 'ズームイン' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'ズームアウト' }));
    fireEvent.click(screen.getByRole('button', { name: 'ズームアウト' }));
    expect(screen.getByText('×0.5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ズームアウト' })).toBeDisabled();
  });

  it('制御モードでは zoom の持ち主が利用側で、onZoomChange が呼ばれる', () => {
    const onZoomChange = vi.fn();
    function Wrapper() {
      const [z, setZ] = useState(0);
      return (
        <TimeGrid
          columns={columns}
          events={events}
          zoom={z}
          onZoomChange={(n) => {
            onZoomChange(n);
            setZ(n);
          }}
        />
      );
    }
    render(<Wrapper />);
    expect(screen.getByText('×0.5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ズームイン' }));
    expect(onZoomChange).toHaveBeenCalledWith(1);
    expect(screen.getByText('×1')).toBeInTheDocument();
  });

  it('zoom を固定したまま利用側が更新しなければ表示は変わらない', () => {
    render(<TimeGrid columns={columns} events={events} zoom={1} />);
    fireEvent.click(screen.getByRole('button', { name: 'ズームイン' }));
    expect(screen.getByText('×1')).toBeInTheDocument();
  });

  it('showZoomControl=false か段階が 1 つならズーム操作を出さない', () => {
    const { rerender } = render(<TimeGrid columns={columns} showZoomControl={false} />);
    expect(screen.queryByRole('button', { name: 'ズームイン' })).toBeNull();
    rerender(<TimeGrid columns={columns} zoomLevels={[1]} />);
    expect(screen.queryByRole('button', { name: 'ズームイン' })).toBeNull();
  });

  it('日表示は 1 列だけ、週・リソース表示は全列を描画する', () => {
    const { rerender, container } = render(<TimeGrid columns={columns} view="day" dayColumn="b" />);
    expect(container.firstElementChild).toHaveClass('rgu-timegrid--day');
    expect(screen.getAllByRole('group', { name: /スタジオ/ })).toHaveLength(1);
    expect(screen.getByRole('group', { name: 'スタジオB' })).toBeInTheDocument();
    rerender(<TimeGrid columns={columns} view="day" dayColumn="zzz" />);
    expect(screen.getByRole('group', { name: 'スタジオA' })).toBeInTheDocument();
    rerender(<TimeGrid columns={columns} view="week" />);
    expect(container.firstElementChild).toHaveClass('rgu-timegrid--week');
    expect(screen.getAllByRole('group', { name: /スタジオ/ })).toHaveLength(3);
    rerender(<TimeGrid columns={columns} view="resource" />);
    expect(container.firstElementChild).toHaveClass('rgu-timegrid--resource');
    expect(screen.getAllByRole('group', { name: /スタジオ/ })).toHaveLength(3);
  });

  it('予定は button で、クリックで onEventClick が呼ばれる（Enter／Space は button の標準操作）', () => {
    const onEventClick = vi.fn();
    render(<TimeGrid columns={columns} events={events} onEventClick={onEventClick} />);
    fireEvent.click(eventButton('昼の番組'));
    expect(onEventClick).toHaveBeenCalledWith(events[3]);
    expect(eventButton('昼の番組')).toHaveAttribute('type', 'button');
  });

  it('予定の title に時刻範囲を持つ', () => {
    render(<TimeGrid columns={columns} events={events} />);
    expect(eventButton('朝の番組')).toHaveAttribute('title', '06:00–07:00');
  });
});
