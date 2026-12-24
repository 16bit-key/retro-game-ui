import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { CurveEditor, curvePath } from './CurveEditor';
import type { CurvePoint } from './CurveEditor';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const curveCss = readCss('components/curve-editor.css');

const three: CurvePoint[] = [
  { x: 0, y: 0 },
  { x: 50, y: 50 },
  { x: 100, y: 100 },
];

// jsdom has no PointerEvent, so coordinates are dropped. Provide a minimal substitute built on MouseEvent.
beforeAll(() => {
  if (typeof window.PointerEvent === 'undefined') {
    class PointerEventShim extends MouseEvent {
      pointerId: number;
      constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
      }
    }
    vi.stubGlobal('PointerEvent', PointerEventShim);
  }
});

/** jsdom has no dimensions, so give the interaction area a 200x200 rectangle. */
function sizeControl(container: HTMLElement) {
  const control = container.querySelector<HTMLElement>('.rgu-curve-editor__control')!;
  control.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 200, bottom: 200, width: 200, height: 200, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
  return control;
}

describe('CurveEditor', () => {
  it('既定は両端 2 点の直線で、制御点が role=slider になる', () => {
    const { container } = render(<CurveEditor aria-label="あかるさ" />);
    expect(container.firstElementChild).toHaveClass('rgu-curve-editor');
    const points = screen.getAllByRole('slider');
    expect(points).toHaveLength(2);
    expect(points[0]).toHaveAttribute('aria-label', 'あかるさ 1');
    expect(points[1]).toHaveAttribute('aria-valuenow', '100');
    expect(points[1]).toHaveAttribute('aria-valuetext', 'x 100, y 100');
  });

  it('label が各制御点の名前になり、位置が割合で与えられる（y は上が大きい）', () => {
    render(<CurveEditor label="ひかり" defaultValue={[{ x: 25, y: 75 }, { x: 100, y: 100 }]} />);
    const point = screen.getAllByRole('slider', { name: 'ひかり' })[0]!;
    expect(point.style.left).toBe('25%');
    expect(point.style.top).toBe('25%');
  });

  it('矢印キーで y（上下）と x（左右）が動き、onValueChange に全制御点が渡る', () => {
    const onValueChange = vi.fn();
    render(<CurveEditor aria-label="あ" defaultValue={three} step={5} onValueChange={onValueChange} />);
    const mid = screen.getAllByRole('slider')[1]!;
    fireEvent.keyDown(mid, { key: 'ArrowUp' });
    expect(mid).toHaveAttribute('aria-valuenow', '55');
    fireEvent.keyDown(mid, { key: 'ArrowRight' });
    expect(mid).toHaveAttribute('aria-valuetext', 'x 55, y 55');
    expect(onValueChange).toHaveBeenLastCalledWith([
      { x: 0, y: 0 },
      { x: 55, y: 55 },
      { x: 100, y: 100 },
    ]);
    fireEvent.keyDown(mid, { key: 'PageDown' });
    expect(mid).toHaveAttribute('aria-valuenow', '5');
    fireEvent.keyDown(mid, { key: 'Home' });
    expect(mid).toHaveAttribute('aria-valuenow', '100');
    fireEvent.keyDown(mid, { key: 'End' });
    expect(mid).toHaveAttribute('aria-valuenow', '0');
  });

  it('中間の制御点の x は隣を越えず、両端の x は固定', () => {
    render(<CurveEditor aria-label="あ" defaultValue={three} step={25} />);
    const [first, mid, end] = screen.getAllByRole('slider');
    fireEvent.keyDown(mid!, { key: 'ArrowRight' });
    fireEvent.keyDown(mid!, { key: 'ArrowRight' });
    fireEvent.keyDown(mid!, { key: 'ArrowRight' });
    expect(mid).toHaveAttribute('aria-valuetext', 'x 100, y 50');
    fireEvent.keyDown(first!, { key: 'ArrowRight' });
    expect(first).toHaveAttribute('aria-valuetext', 'x 0, y 0');
    fireEvent.keyDown(end!, { key: 'ArrowLeft' });
    expect(end).toHaveAttribute('aria-valuetext', 'x 100, y 100');
  });

  it('y は範囲の端を越えず、変化が無いときは onValueChange を呼ばない', () => {
    const onValueChange = vi.fn();
    render(<CurveEditor aria-label="あ" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getAllByRole('slider')[1]!, { key: 'ArrowUp' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('空き領域のクリックで制御点が x の順に追加される', () => {
    const onValueChange = vi.fn();
    const { container } = render(<CurveEditor aria-label="あ" onValueChange={onValueChange} />);
    const control = sizeControl(container);
    fireEvent.pointerDown(control, { button: 0, clientX: 100, clientY: 50, pointerId: 1 });
    expect(screen.getAllByRole('slider')).toHaveLength(3);
    expect(onValueChange).toHaveBeenLastCalledWith([
      { x: 0, y: 0 },
      { x: 50, y: 75 },
      { x: 100, y: 100 },
    ]);
  });

  it('追加後にドラッグすると、その制御点が動く', () => {
    const { container } = render(<CurveEditor aria-label="あ" />);
    const control = sizeControl(container);
    fireEvent.pointerDown(control, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(control, { clientX: 120, clientY: 40, pointerId: 1 });
    expect(screen.getAllByRole('slider')[1]).toHaveAttribute('aria-valuetext', 'x 60, y 80');
    fireEvent.pointerUp(control, { pointerId: 1 });
    fireEvent.pointerMove(control, { clientX: 20, clientY: 20, pointerId: 1 });
    expect(screen.getAllByRole('slider')[1]).toHaveAttribute('aria-valuetext', 'x 60, y 80');
  });

  it('制御点のドラッグで動く（領域外へ出しても端に収まる）', () => {
    const { container } = render(<CurveEditor aria-label="あ" defaultValue={three} />);
    const control = sizeControl(container);
    const mid = screen.getAllByRole('slider')[1]!;
    fireEvent.pointerDown(mid, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(control, { clientX: 100, clientY: -50, pointerId: 1 });
    expect(mid).toHaveAttribute('aria-valuetext', 'x 50, y 100');
    expect(screen.getAllByRole('slider')).toHaveLength(3);
  });

  it('既存の制御点と同じ x へは追加しない', () => {
    const { container } = render(<CurveEditor aria-label="あ" defaultValue={three} />);
    const control = sizeControl(container);
    fireEvent.pointerDown(control, { button: 0, clientX: 100, clientY: 20, pointerId: 1 });
    expect(screen.getAllByRole('slider')).toHaveLength(3);
  });

  it('addable=false・maxPoints 到達では追加しない', () => {
    const { container, rerender } = render(<CurveEditor aria-label="あ" addable={false} />);
    fireEvent.pointerDown(sizeControl(container), { button: 0, clientX: 100, clientY: 50, pointerId: 1 });
    expect(screen.getAllByRole('slider')).toHaveLength(2);
    rerender(<CurveEditor aria-label="あ" maxPoints={2} />);
    fireEvent.pointerDown(sizeControl(container), { button: 0, clientX: 100, clientY: 50, pointerId: 1 });
    expect(screen.getAllByRole('slider')).toHaveLength(2);
  });

  it('Delete／Backspace で中間の制御点を削除でき、両端は削除できない', () => {
    render(<CurveEditor aria-label="あ" defaultValue={three} />);
    const [first, mid, end] = screen.getAllByRole('slider');
    fireEvent.keyDown(first!, { key: 'Delete' });
    fireEvent.keyDown(end!, { key: 'Backspace' });
    expect(screen.getAllByRole('slider')).toHaveLength(3);
    fireEvent.keyDown(mid!, { key: 'Delete' });
    expect(screen.getAllByRole('slider')).toHaveLength(2);
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState(three);
      return <CurveEditor aria-label="あ" value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    fireEvent.keyDown(screen.getAllByRole('slider')[1]!, { key: 'ArrowUp' });
    expect(screen.getAllByRole('slider')[1]).toHaveAttribute('aria-valuenow', '51');
  });

  it('制御: onValueChange だけでは動かない', () => {
    render(<CurveEditor aria-label="あ" value={three} onValueChange={() => undefined} />);
    fireEvent.keyDown(screen.getAllByRole('slider')[1]!, { key: 'ArrowUp' });
    expect(screen.getAllByRole('slider')[1]).toHaveAttribute('aria-valuenow', '50');
  });

  it('disabled では操作を受けず、aria-disabled になる', () => {
    const onValueChange = vi.fn();
    const { container } = render(<CurveEditor aria-label="あ" defaultValue={three} disabled onValueChange={onValueChange} />);
    const mid = screen.getAllByRole('slider')[1]!;
    expect(mid).toHaveAttribute('aria-disabled', 'true');
    expect(mid).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(mid, { key: 'ArrowUp' });
    fireEvent.pointerDown(sizeControl(container), { button: 0, clientX: 20, clientY: 20, pointerId: 1 });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('曲線は全制御点を通り、行き過ぎない（単調な点列では単調）', () => {
    const d = curvePath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 90 },
        { x: 100, y: 100 },
      ],
      0,
      100,
    );
    expect(d.startsWith('M0 100')).toBe(true);
    expect(d).toContain('10 10');
    const ys = [...d.matchAll(/ (-?[\d.]+)(?= |$)/g)].map((m) => Number(m[1]));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
  });

  it('テーマ属性配下で曲線エディタ用トークンが効き、テーマごとに角が違う', () => {
    injectCss(classic16 + curveCss);
    render(
      <ThemeProvider>
        <CurveEditor aria-label="あ" />
      </ThemeProvider>,
    );
    const point = screen.getAllByRole('slider')[0]!;
    expect(resolveToken(point, '--rgu-curve-line')).toBe('var(--rgu-color-accent)');
    expect(resolveToken(point, '--rgu-curve-point-radius')).toBe('0');
    expect(readCss('themes/pastel-16.css')).toContain('--rgu-curve-point-radius: var(--rgu-radius);');
  });
});
