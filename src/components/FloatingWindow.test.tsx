import { fireEvent, render, screen } from '@testing-library/react';
import { firePointer } from '../test/pointer';
import { FloatingWindow } from './FloatingWindow';

const handle = () => screen.getByRole('heading', { name: 'ステータス' });
const win = () => handle().parentElement as HTMLElement;

describe('FloatingWindow', () => {
  it('Window の様式で見出しと中身を描画し、初期位置を持つ', () => {
    render(
      <FloatingWindow title="ステータス" defaultPosition={{ x: 20, y: 30 }}>
        なかみ
      </FloatingWindow>,
    );
    expect(win()).toHaveClass('rgu-window', 'rgu-floating-window');
    expect(screen.getByText('なかみ')).toHaveClass('rgu-window__body');
    expect(win().style.left).toBe('20px');
    expect(win().style.top).toBe('30px');
  });

  it('見出しをドラッグして動かせる', () => {
    const onPositionChange = vi.fn();
    render(
      <FloatingWindow title="ステータス" defaultPosition={{ x: 10, y: 10 }} onPositionChange={onPositionChange}>
        x
      </FloatingWindow>,
    );
    firePointer(handle(), 'pointerdown', { clientX: 15, clientY: 15 });
    firePointer(handle(), 'pointermove', { clientX: 65, clientY: 45 });
    expect(win().style.left).toBe('60px');
    expect(win().style.top).toBe('40px');
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 60, y: 40 });
    firePointer(handle(), 'pointerup');
    firePointer(handle(), 'pointermove', { clientX: 200, clientY: 200 });
    expect(win().style.left).toBe('60px');
  });

  it('矢印キーで動き、負の位置には出ない', () => {
    render(
      <FloatingWindow title="ステータス" defaultPosition={{ x: 5, y: 5 }}>
        x
      </FloatingWindow>,
    );
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });
    expect(win().style.left).toBe('15px');
    fireEvent.keyDown(handle(), { key: 'ArrowUp' });
    expect(win().style.top).toBe('0px');
  });

  it('制御: position の持ち主は利用側', () => {
    const onPositionChange = vi.fn();
    render(
      <FloatingWindow title="ステータス" position={{ x: 40, y: 40 }} onPositionChange={onPositionChange}>
        x
      </FloatingWindow>,
    );
    fireEvent.keyDown(handle(), { key: 'ArrowDown' });
    expect(onPositionChange).toHaveBeenCalledWith({ x: 40, y: 50 });
    expect(win().style.top).toBe('40px');
  });
});
