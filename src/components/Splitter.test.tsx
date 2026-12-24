import { fireEvent, render, screen } from '@testing-library/react';
import { firePointer } from '../test/pointer';
import { Splitter } from './Splitter';

const handle = () => screen.getByRole('separator');

describe('Splitter', () => {
  it('二つの領域と境目（aria）を描画する', () => {
    render(<Splitter first="ひだり" second="みぎ" />);
    expect(screen.getByText('ひだり')).toBeInTheDocument();
    expect(screen.getByText('みぎ')).toBeInTheDocument();
    expect(handle()).toHaveAttribute('aria-valuenow', '50');
    expect(handle()).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('縦分割では境目が横向きになり、上下キーで動く', () => {
    render(<Splitter first="うえ" second="した" orientation="vertical" />);
    expect(handle()).toHaveAttribute('aria-orientation', 'horizontal');
    fireEvent.keyDown(handle(), { key: 'ArrowDown' });
    expect(handle()).toHaveAttribute('aria-valuenow', '55');
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
    expect(handle()).toHaveAttribute('aria-valuenow', '55');
  });

  it('矢印キー・Home/End で変わり、min/max に収まる', () => {
    const onValueChange = vi.fn();
    render(<Splitter first="a" second="b" onValueChange={onValueChange} />);
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });
    expect(handle()).toHaveAttribute('aria-valuenow', '55');
    expect(onValueChange).toHaveBeenLastCalledWith(55);
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
    fireEvent.keyDown(handle(), { key: 'Home' });
    expect(handle()).toHaveAttribute('aria-valuenow', '10');
    fireEvent.keyDown(handle(), { key: 'End' });
    expect(handle()).toHaveAttribute('aria-valuenow', '90');
  });

  it('ドラッグで割合が変わる', () => {
    const { container } = render(<Splitter first="a" second="b" />);
    const root = container.firstElementChild as HTMLElement;
    root.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
    firePointer(handle(), 'pointerdown', { clientX: 100 });
    firePointer(handle(), 'pointermove', { clientX: 150 });
    expect(handle()).toHaveAttribute('aria-valuenow', '75');
    firePointer(handle(), 'pointerup');
    firePointer(handle(), 'pointermove', { clientX: 20 });
    expect(handle()).toHaveAttribute('aria-valuenow', '75');
  });

  it('制御: value の持ち主は利用側', () => {
    const onValueChange = vi.fn();
    render(<Splitter first="a" second="b" value={30} onValueChange={onValueChange} />);
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith(35);
    expect(handle()).toHaveAttribute('aria-valuenow', '30');
  });
});
