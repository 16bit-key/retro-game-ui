import { render, screen } from '@testing-library/react';
import { PieChart } from './PieChart';

const DATA = [
  { label: 'ぶき', value: 50 },
  { label: 'ぼうぐ', value: 30 },
  { label: 'どうぐ', value: 20 },
];

const slices = (c: HTMLElement) => c.querySelectorAll('.rgu-pie__slice');

describe('PieChart', () => {
  it('値が正のデータの数だけ扇を描く', () => {
    const { container } = render(<PieChart data={[...DATA, { label: 'なし', value: 0 }]} />);
    expect(slices(container).length).toBe(3);
  });

  it('系列色クラスを順に割り当て、7 件目以降は繰り返す', () => {
    const data = Array.from({ length: 7 }, (_, i) => ({ label: `L${i}`, value: 1 }));
    const { container } = render(<PieChart data={data} />);
    const classes = [...slices(container)].map((s) => s.getAttribute('class'));
    expect(classes[0]).toContain('rgu-pie__slice--1');
    expect(classes[5]).toContain('rgu-pie__slice--6');
    expect(classes[6]).toContain('rgu-pie__slice--1');
  });

  it('img ロールをもち、既定のアクセシブルネームは構成比の要約', () => {
    render(<PieChart data={DATA} />);
    expect(screen.getByRole('img', { name: 'ぶき 50%、ぼうぐ 30%、どうぐ 20%' })).toBeInTheDocument();
  });

  it('aria-label で名前を指定できる', () => {
    render(<PieChart data={DATA} aria-label="もちものの内訳" />);
    expect(screen.getByRole('img', { name: 'もちものの内訳' })).toBeInTheDocument();
  });

  it('凡例にラベル・値・割合を出し、showLegend=false で消せる', () => {
    const { rerender } = render(<PieChart data={DATA} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('50（50%）')).toBeInTheDocument();
    rerender(<PieChart data={DATA} showLegend={false} />);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('formatValue で凡例の値を整える', () => {
    render(<PieChart data={DATA} formatValue={(v) => `${v}G`} />);
    expect(screen.getByText('50G（50%）')).toBeInTheDocument();
  });

  it('各扇に title（ラベル・値・割合）を持つ', () => {
    const { container } = render(<PieChart data={DATA} />);
    expect(container.querySelector('.rgu-pie__slice title')!.textContent).toBe('ぶき: 50（50%）');
  });

  it('donut で内側の弧を含む path になる', () => {
    const { container, rerender } = render(<PieChart data={DATA} />);
    expect(slices(container)[0]!.getAttribute('d')).toMatch(/^M 50 50 L/);
    rerender(<PieChart data={DATA} donut />);
    expect(slices(container)[0]!.getAttribute('d')).not.toMatch(/^M 50 50/);
  });

  it('1 件だけのときも全周を描く', () => {
    const { container } = render(<PieChart data={[{ label: 'ぜんぶ', value: 3 }]} />);
    expect(slices(container)).toHaveLength(1);
    expect(slices(container)[0]!.getAttribute('d')).not.toContain('NaN');
  });

  it('合計が 0・空・不正値でも壊れず、空の円を描く', () => {
    const { container } = render(
      <PieChart
        data={[
          { label: 'a', value: 0 },
          { label: 'b', value: -3 },
          { label: 'c', value: Number.NaN },
        ]}
      />,
    );
    expect(slices(container)).toHaveLength(0);
    expect(container.querySelector('.rgu-pie__empty')).not.toBeNull();
    expect(screen.getAllByText(/（0%）/)).toHaveLength(3);
    render(<PieChart data={[]} />);
  });

  it('className とその他の属性を外側の要素へ渡す', () => {
    const { container } = render(<PieChart data={DATA} className="x" data-testid="p" />);
    expect(container.firstElementChild).toHaveClass('rgu-pie', 'x');
    expect(screen.getByTestId('p')).toBe(container.firstElementChild);
  });
});
