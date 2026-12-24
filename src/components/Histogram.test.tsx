import { render, screen } from '@testing-library/react';
import { Histogram } from './Histogram';

const bars = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('.rgu-histogram__bar')];

describe('Histogram', () => {
  it('img として描画し、label をアクセシブルネームにする', () => {
    render(<Histogram label="明るさの分布" values={[1, 2, 3]} />);
    expect(screen.getByRole('img', { name: '明るさの分布' })).toHaveClass('rgu-histogram');
  });

  it('最大値に対する割合を高さ（%）で与える', () => {
    const { container } = render(<Histogram label="h" values={[5, 10, 0]} />);
    expect(bars(container).map((b) => b.style.height)).toEqual(['50%', '100%', '0%']);
  });

  it('max 指定で基準が変わり、超過は 100% に丸める', () => {
    const { container } = render(<Histogram label="h" values={[5, 40]} max={20} />);
    expect(bars(container).map((b) => b.style.height)).toEqual(['25%', '100%']);
  });

  it('負値・非数は 0、空配列は棒なし', () => {
    const { container, rerender } = render(<Histogram label="h" values={[-3, Number.NaN, 4]} />);
    expect(bars(container).map((b) => b.style.height)).toEqual(['0%', '0%', '100%']);
    rerender(<Histogram label="h" values={[]} />);
    expect(bars(container)).toHaveLength(0);
  });

  it('複数系列は同じビンに重ね、tone を系列ごとに与える', () => {
    const { container } = render(
      <Histogram
        label="h"
        series={[
          { name: 'A', values: [2, 4], tone: 'danger' },
          { name: 'B', values: [4, 2], tone: 'warning' },
        ]}
      />,
    );
    expect(container.querySelectorAll('.rgu-histogram__bin')).toHaveLength(2);
    const b = bars(container);
    expect(b[0]).toHaveClass('rgu-histogram__bar--danger');
    expect(b[1]).toHaveClass('rgu-histogram__bar--warning');
    expect(b.map((x) => x.style.height)).toEqual(['50%', '100%', '100%', '50%']);
  });

  it('series が values より優先される', () => {
    const { container } = render(<Histogram label="h" values={[1]} series={[{ values: [1, 1] }]} />);
    expect(container.querySelectorAll('.rgu-histogram__bin')).toHaveLength(2);
  });

  it('tone と binLabels が反映される', () => {
    const { container } = render(<Histogram label="h" values={[3]} tone="warning" binLabels={['0-9']} />);
    expect(bars(container)[0]).toHaveClass('rgu-histogram__bar--warning');
    expect(container.querySelector('.rgu-histogram__bin')).toHaveAttribute('title', '0-9 / 3');
  });

  it('className と任意の属性を引き継ぐ', () => {
    render(<Histogram label="h" values={[1]} className="x" data-testid="hg" />);
    expect(screen.getByTestId('hg')).toHaveClass('rgu-histogram', 'x');
  });
});
