import { render, screen } from '@testing-library/react';
import { FunnelChart } from './FunnelChart';

const ITEMS = [
  { label: 'おとずれた', value: 200 },
  { label: 'ためした', value: 100 },
  { label: 'かった', value: 50 },
];

const bars = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>('.rgu-funnel-chart__bar'));

describe('FunnelChart', () => {
  it('段の数だけ項目を順に描き、名前と数値を出す', () => {
    render(<FunnelChart aria-label="けっか" items={ITEMS} />);
    const list = screen.getByRole('list', { name: 'けっか' });
    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('おとずれた')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('最大値を 100% として幅を割り当てる', () => {
    const { container } = render(<FunnelChart items={ITEMS} />);
    expect(bars(container).map((b) => b.style.width)).toEqual(['100%', '50%', '25%']);
  });

  it('showRate で先頭の段に対する割合を添える', () => {
    render(<FunnelChart items={ITEMS} showRate />);
    expect(screen.getByText('(100%)')).toBeInTheDocument();
    expect(screen.getByText('(25%)')).toBeInTheDocument();
  });

  it('formatValue で数値の表示を整える', () => {
    render(<FunnelChart items={ITEMS} formatValue={(v) => `${v}人`} />);
    expect(screen.getByText('200人')).toBeInTheDocument();
  });

  it('taper 指定時だけ台形に切り抜く', () => {
    const { container, rerender } = render(<FunnelChart items={ITEMS} />);
    expect(bars(container)[0]!.style.clipPath).toBe('');
    expect(container.firstElementChild).not.toHaveAttribute('data-taper');
    rerender(<FunnelChart items={ITEMS} taper />);
    expect(container.firstElementChild).toHaveAttribute('data-taper');
    expect(bars(container)[0]!.style.clipPath).toContain('polygon');
  });

  it('tone を data-tone に出す', () => {
    render(<FunnelChart items={[{ label: 'あ', value: 1, tone: 'danger' }]} />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-tone', 'danger');
  });

  it('空・不正な値でも壊れない', () => {
    const { container, rerender } = render(<FunnelChart items={[]} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    rerender(
      <FunnelChart
        showRate
        items={[
          { label: 'あ', value: 0 },
          { label: 'い', value: Number.NaN },
          { label: 'う', value: -3 },
        ]}
      />,
    );
    expect(bars(container).map((b) => b.style.width)).toEqual(['0%', '0%', '0%']);
  });
});
