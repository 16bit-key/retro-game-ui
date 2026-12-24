import { render, screen } from '@testing-library/react';
import { Statistic } from './Statistic';

describe('Statistic', () => {
  it('見出しと値を描画する', () => {
    render(<Statistic label="ゴールド" value={1200} />);
    expect(screen.getByText('ゴールド')).toHaveClass('rgu-statistic__label');
    expect(screen.getByText('1200')).toHaveClass('rgu-statistic__value');
  });

  it('format で値を整形できる', () => {
    render(<Statistic label="ゴールド" value={1200} format={(v) => `${Number(v).toLocaleString('en-US')} G`} />);
    expect(screen.getByText('1,200 G')).toBeInTheDocument();
  });

  it('増減の向きを記号と読み上げ文言で表す', () => {
    const { container } = render(<Statistic label="経験値" value={10} trend="up" delta="+12" />);
    expect(screen.getByText('▲')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('増加')).toBeInTheDocument();
    expect(screen.getByText('+12')).toHaveClass('rgu-statistic__delta');
    expect(container.querySelector('.rgu-statistic__trend')).toHaveAttribute('data-tone', 'good');
  });

  it('下降は bad、横ばいは flat の状態色になる', () => {
    const { container, rerender } = render(<Statistic label="体力" value={5} trend="down" />);
    expect(screen.getByText('▼')).toBeInTheDocument();
    expect(container.querySelector('.rgu-statistic__trend')).toHaveAttribute('data-tone', 'bad');
    rerender(<Statistic label="体力" value={5} trend="flat" />);
    expect(screen.getByText('－')).toBeInTheDocument();
    expect(container.querySelector('.rgu-statistic__trend')).toHaveAttribute('data-tone', 'flat');
  });

  it('invertTone で色の意味が反転する', () => {
    const { container } = render(<Statistic label="エラー数" value={3} trend="down" invertTone />);
    expect(container.querySelector('.rgu-statistic__trend')).toHaveAttribute('data-tone', 'good');
  });

  it('増減も補足も無いときは増減の領域を出さない', () => {
    const { container } = render(<Statistic label="a" value="b" />);
    expect(container.querySelector('.rgu-statistic__trend')).toBeNull();
  });
});
