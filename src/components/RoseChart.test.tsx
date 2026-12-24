import { render, screen } from '@testing-library/react';
import { RoseChart } from './RoseChart';

const sectors = (c: HTMLElement) => c.querySelectorAll('.rgu-rose-chart__sector');
// The d attribute of a sector: M50,50 L<p1> A<r>,<r> ...
const radius = (el: Element) => Number(/A([\d.]+),/.exec(el.getAttribute('d')!)![1]);

describe('RoseChart', () => {
  it('値のある項目ごとに扇を描く（0・負・有限でない値は描かない）', () => {
    const data = [
      { label: 'a', value: 3 },
      { label: 'b', value: 0 },
      { label: 'c', value: -2 },
      { label: 'd', value: Number.NaN },
      { label: 'e', value: 5 },
    ];
    const { container } = render(<RoseChart data={data} />);
    expect(sectors(container)).toHaveLength(2);
  });

  it('半径は値の平方根に比例する（面積が値に比例）', () => {
    const { container } = render(
      <RoseChart
        data={[
          { label: 'big', value: 4 },
          { label: 'small', value: 1 },
        ]}
      />,
    );
    const [big, small] = Array.from(sectors(container));
    expect(radius(big!) / radius(small!)).toBeCloseTo(2, 1);
  });

  it('max を超える値は外周で止まる', () => {
    const { container } = render(
      <RoseChart
        max={10}
        data={[
          { label: 'a', value: 10 },
          { label: 'b', value: 99 },
        ]}
      />,
    );
    const [a, b] = Array.from(sectors(container));
    expect(radius(a!)).toBe(radius(b!));
  });

  it('項目が 1 つなら円で描く', () => {
    const { container } = render(<RoseChart data={[{ label: 'a', value: 2 }]} />);
    expect(container.querySelector('circle.rgu-rose-chart__sector')).not.toBeNull();
    expect(container.querySelector('path')).toBeNull();
  });

  it('各扇にラベルと値の title を持つ', () => {
    render(
      <RoseChart
        aria-label="しゅうけい"
        data={[
          { label: 'ひ', value: 3 },
          { label: 'みず', value: 1 },
        ]}
      />,
    );
    expect(screen.getByText('ひ: 3')).toBeInTheDocument();
    expect(screen.getByText('みず: 1')).toBeInTheDocument();
  });

  it('名前があれば img、無ければ装飾（aria-hidden）', () => {
    const { rerender } = render(<RoseChart data={[{ label: 'a', value: 1 }]} />);
    expect(screen.queryByRole('img')).toBeNull();
    rerender(<RoseChart aria-label="ぐらふ" data={[{ label: 'a', value: 1 }]} />);
    expect(screen.getByRole('img', { name: 'ぐらふ' })).toBeInTheDocument();
  });

  it('grid=false で目安の輪を描かない', () => {
    const { container, rerender } = render(<RoseChart data={[]} />);
    expect(container.querySelectorAll('.rgu-rose-chart__grid')).toHaveLength(2);
    rerender(<RoseChart data={[]} grid={false} />);
    expect(container.querySelectorAll('.rgu-rose-chart__grid')).toHaveLength(0);
  });

  it('空・全て 0・max が不正でも壊れない', () => {
    const { container, rerender } = render(<RoseChart data={[]} />);
    expect(sectors(container)).toHaveLength(0);
    rerender(<RoseChart data={[{ label: 'a', value: 0 }]} />);
    expect(sectors(container)).toHaveLength(0);
    rerender(<RoseChart max={0} data={[{ label: 'a', value: 3 }]} />);
    expect(sectors(container)).toHaveLength(0);
  });

  it('色は 4 色を順に巡る', () => {
    const data = Array.from({ length: 5 }, (_, i) => ({ label: `x${i}`, value: 1 }));
    const { container } = render(<RoseChart data={data} />);
    expect(sectors(container)[4]!.classList.contains('rgu-rose-chart__sector--0')).toBe(true);
  });
});
