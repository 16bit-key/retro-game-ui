import { fireEvent, render, screen } from '@testing-library/react';
import { RangeSlider } from './RangeSlider';

describe('RangeSlider', () => {
  it('つまみ 2 つが既定の名前と範囲を持つ', () => {
    render(<RangeSlider label="はんい" defaultValue={[20, 70]} />);
    const [low, high] = screen.getAllByRole('slider');
    expect(low).toHaveAccessibleName('はんい 最小値');
    expect(high).toHaveAccessibleName('はんい 最大値');
    expect(low).toHaveAttribute('aria-valuenow', '20');
    expect(high).toHaveAttribute('aria-valuenow', '70');
    // The thumbs indicate via aria the range within which they cannot cross each other
    expect(low).toHaveAttribute('aria-valuemax', '70');
    expect(high).toHaveAttribute('aria-valuemin', '20');
  });

  it('省略時は [min, max] から始まる', () => {
    render(<RangeSlider thumbLabels={['下', '上']} min={5} max={15} />);
    expect(screen.getByRole('slider', { name: '下' })).toHaveAttribute('aria-valuenow', '5');
    expect(screen.getByRole('slider', { name: '上' })).toHaveAttribute('aria-valuenow', '15');
  });

  it('キーで各つまみを動かし、onValueChange へ [下限, 上限] を渡す', () => {
    const onValueChange = vi.fn();
    render(<RangeSlider defaultValue={[20, 70]} onValueChange={onValueChange} />);
    const [low, high] = screen.getAllByRole('slider');
    fireEvent.keyDown(low!, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenLastCalledWith([21, 70]);
    fireEvent.keyDown(high!, { key: 'ArrowLeft' });
    expect(onValueChange).toHaveBeenLastCalledWith([21, 69]);
  });

  it('つまみは互いを越えない（End は相手の位置で止まる）', () => {
    render(<RangeSlider defaultValue={[20, 70]} />);
    const [low, high] = screen.getAllByRole('slider');
    fireEvent.keyDown(low!, { key: 'End' });
    expect(low).toHaveAttribute('aria-valuenow', '70');
    fireEvent.keyDown(low!, { key: 'ArrowRight' });
    expect(low).toHaveAttribute('aria-valuenow', '70');
    fireEvent.keyDown(high!, { key: 'Home' });
    expect(high).toHaveAttribute('aria-valuenow', '70');
  });

  it('制御: value の持ち主は利用側。showValue で範囲を表示する', () => {
    const { rerender } = render(<RangeSlider value={[10, 30]} onValueChange={() => undefined} showValue />);
    fireEvent.keyDown(screen.getAllByRole('slider')[0]!, { key: 'ArrowRight' });
    expect(screen.getAllByRole('slider')[0]).toHaveAttribute('aria-valuenow', '10');
    expect(screen.getByText('10 – 30')).toHaveClass('rgu-slider__value');
    rerender(<RangeSlider value={[15, 30]} onValueChange={() => undefined} showValue />);
    expect(screen.getByText('15 – 30')).toBeInTheDocument();
  });

  it('塗りの位置が範囲に一致する', () => {
    const { container } = render(<RangeSlider defaultValue={[20, 70]} />);
    const fill = container.querySelector<HTMLElement>('.rgu-slider__fill')!;
    expect(fill.style.left).toBe('20%');
    expect(fill.style.width).toBe('50%');
  });

  it('disabled では動かない', () => {
    render(<RangeSlider defaultValue={[20, 70]} disabled />);
    const [low] = screen.getAllByRole('slider');
    fireEvent.keyDown(low!, { key: 'ArrowRight' });
    expect(low).toHaveAttribute('aria-valuenow', '20');
  });
});
