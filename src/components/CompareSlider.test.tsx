import { fireEvent, render, screen } from '@testing-library/react';
import { firePointer } from '../test/pointer';
import { CompareSlider } from './CompareSlider';

const handle = () => screen.getByRole('slider', { name: '比較の境目' });

describe('CompareSlider', () => {
  it('前後の内容と境目（aria）を描画する', () => {
    render(<CompareSlider before="まえ" after="あと" />);
    expect(screen.getByText('まえ')).toBeInTheDocument();
    expect(screen.getByText('あと')).toBeInTheDocument();
    expect(handle()).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('まえ').style.clipPath).toBe('inset(0px 50% 0px 0px)');
  });

  it('矢印キー・Home/End で境目が動く', () => {
    const onValueChange = vi.fn();
    render(<CompareSlider before="まえ" after="あと" onValueChange={onValueChange} />);
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });
    expect(handle()).toHaveAttribute('aria-valuenow', '55');
    expect(onValueChange).toHaveBeenLastCalledWith(55);
    fireEvent.keyDown(handle(), { key: 'Home' });
    expect(handle()).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
    expect(handle()).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(handle(), { key: 'End' });
    expect(handle()).toHaveAttribute('aria-valuenow', '100');
  });

  it('ドラッグ（押下位置・移動）で境目が動く', () => {
    const { container } = render(<CompareSlider before="まえ" after="あと" />);
    const root = container.firstElementChild as HTMLElement;
    root.getBoundingClientRect = () => ({ left: 0, width: 200 }) as DOMRect;
    firePointer(root, 'pointerdown', { clientX: 50 });
    expect(handle()).toHaveAttribute('aria-valuenow', '25');
    firePointer(root, 'pointermove', { clientX: 150 });
    expect(handle()).toHaveAttribute('aria-valuenow', '75');
    firePointer(root, 'pointerup');
    firePointer(root, 'pointermove', { clientX: 10 });
    expect(handle()).toHaveAttribute('aria-valuenow', '75');
  });

  it('枠を押下するとハンドルへフォーカスが移り、続けてキー操作できる', () => {
    const { container } = render(<CompareSlider before="まえ" after="あと" />);
    const root = container.firstElementChild as HTMLElement;
    root.getBoundingClientRect = () => ({ left: 0, width: 200 }) as DOMRect;
    expect(handle()).not.toHaveFocus();
    firePointer(root, 'pointerdown', { clientX: 100 });
    expect(handle()).toHaveFocus();
    firePointer(root, 'pointerup');
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowRight' });
    expect(handle()).toHaveAttribute('aria-valuenow', '55');
  });

  it('枠の mousedown は既定動作が抑止され、フォーカスを奪われない', () => {
    const { container } = render(<CompareSlider before="まえ" after="あと" />);
    const root = container.firstElementChild as HTMLElement;
    firePointer(root, 'pointerdown', { clientX: 0 });
    expect(handle()).toHaveFocus();
    // fireEvent returns true when preventDefault was not called
    expect(fireEvent.mouseDown(root)).toBe(false);
    expect(handle()).toHaveFocus();
  });

  it('制御: value の持ち主は利用側', () => {
    const onValueChange = vi.fn();
    render(<CompareSlider before="まえ" after="あと" value={20} onValueChange={onValueChange} />);
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith(25);
    expect(handle()).toHaveAttribute('aria-valuenow', '20');
  });
});
