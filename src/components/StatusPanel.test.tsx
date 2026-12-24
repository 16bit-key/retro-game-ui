import { render, screen } from '@testing-library/react';
import { StatusPanel } from './StatusPanel';
import { hpTone } from './StatusParts';

describe('hpTone（境界値）', () => {
  it('50% 超は normal、ちょうど 50% は warning', () => {
    expect(hpTone(51, 100)).toBe('normal');
    expect(hpTone(50, 100)).toBe('warning');
  });
  it('25% 超は warning、ちょうど 25% は danger', () => {
    expect(hpTone(26, 100)).toBe('warning');
    expect(hpTone(25, 100)).toBe('danger');
  });
  it('0・範囲外・最大値 0 は安全に扱う', () => {
    expect(hpTone(0, 100)).toBe('danger');
    expect(hpTone(-5, 100)).toBe('danger');
    expect(hpTone(200, 100)).toBe('normal');
    expect(hpTone(10, 0)).toBe('danger');
  });
});

describe('StatusPanel', () => {
  it('名前・レベル・HP の数値とバーを表示し、割合が一致する', () => {
    render(<StatusPanel name="ゆうしゃ" level={12} hp={30} maxHp={40} />);
    expect(screen.getByRole('region', { name: 'ゆうしゃのステータス' })).toHaveClass('rgu-status-panel');
    expect(screen.getByText('ゆうしゃ')).toBeInTheDocument();
    expect(screen.getByText('Lv12')).toBeInTheDocument();
    expect(screen.getByText('30 / 40')).toBeInTheDocument();
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '30');
    expect(bar).toHaveAttribute('aria-valuemax', '40');
    expect(bar).toHaveAccessibleName('HP');
    expect(bar).toHaveClass('rgu-gauge--normal');
    expect((bar.querySelector('.rgu-gauge__fill') as HTMLElement).style.width).toBe('75%');
  });

  it('残量に応じて tone が切り替わる', () => {
    const { rerender } = render(<StatusPanel name="a" level={1} hp={20} maxHp={40} />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-gauge--warning');
    rerender(<StatusPanel name="a" level={1} hp={10} maxHp={40} />);
    expect(screen.getByRole('progressbar')).toHaveClass('rgu-gauge--danger');
  });

  it('現在値が範囲外でも表示と aria を 0〜最大に丸める', () => {
    render(<StatusPanel name="a" level={1} hp={99} maxHp={40} />);
    expect(screen.getByText('40 / 40')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  });

  it('サブリソースは maxSub があるときだけ出て、ラベルを差し替えられる', () => {
    const { rerender } = render(<StatusPanel name="a" level={1} hp={1} maxHp={2} />);
    expect(screen.getAllByRole('progressbar')).toHaveLength(1);
    rerender(<StatusPanel name="a" level={1} hp={1} maxHp={2} sub={5} maxSub={10} subLabel="MP" />);
    expect(screen.getAllByRole('progressbar')).toHaveLength(2);
    expect(screen.getByText('MP')).toBeInTheDocument();
    expect(screen.getByText('5 / 10')).toBeInTheDocument();
  });

  it('状態を Chip で表示する（選択不可の情報片）', () => {
    render(<StatusPanel name="a" level={1} hp={1} maxHp={2} statuses={['どく', 'まひ']} />);
    expect(screen.getByText('どく').closest('.rgu-chip')).toBeInTheDocument();
    expect(screen.getByText('まひ')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('アイコンを差し込める', () => {
    render(<StatusPanel name="a" level={1} hp={1} maxHp={2} icon={<span data-testid="ic" />} />);
    expect(screen.getByTestId('ic').parentElement).toHaveClass('rgu-status-panel__icon');
  });

  it('最大値 0 でも壊れない', () => {
    render(<StatusPanel name="a" level={1} hp={0} maxHp={0} />);
    expect(screen.getByText('0 / 0')).toBeInTheDocument();
  });
});
