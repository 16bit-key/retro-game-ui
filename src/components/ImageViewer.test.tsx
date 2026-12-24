import { act, fireEvent, render, screen } from '@testing-library/react';
import { ImageViewer } from './ImageViewer';
import { readCss } from '../test/readCss';

const css = readCss('components/image-viewer.css');
const SRC = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

// jsdom has no PointerEvent and drops coordinates, so provide a substitute built on mouse events.
beforeAll(() => {
  if (typeof window.PointerEvent === 'undefined') {
    class PointerEventShim extends MouseEvent {
      pointerId: number;
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 1;
      }
    }
    Object.defineProperty(window, 'PointerEvent', { value: PointerEventShim, configurable: true });
  }
});

const wheel = (el: Element, deltaY: number) => {
  const event = new WheelEvent('wheel', { deltaY, cancelable: true, bubbles: true });
  act(() => {
    el.dispatchEvent(event);
  });
  return event;
};

const img = (c: HTMLElement) => c.querySelector('img') as HTMLImageElement;
const transform = (c: HTMLElement) => img(c).style.transform;
// Read as numbers, so the test does not depend on differences in how the transform string is written (depending on the jsdom / cssstyle version, y=0 is omitted)
const parsed = (c: HTMLElement) => {
  const t = transform(c);
  const m = /translate\((-?[\d.]+)(?:px)?(?:,\s*(-?[\d.]+)(?:px)?)?\)\s*scale\((-?[\d.]+)\)/.exec(t);
  if (!m) throw new Error(`unexpected transform: ${t}`);
  return { x: Number(m[1]), y: m[2] === undefined ? 0 : Number(m[2]), scale: Number(m[3]) };
};

describe('ImageViewer', () => {
  it('操作面（role=img・名前）・画像・ツールバーを描画する', () => {
    const { container } = render(<ImageViewer src={SRC} alt="けしき" />);
    expect(container.firstElementChild).toHaveClass('rgu-image-viewer');
    expect(screen.getByRole('img', { name: 'けしき' })).toHaveAttribute('tabindex', '0');
    expect(img(container)).toHaveAttribute('src', SRC);
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(transform(container)).toBe('translate(0px) scale(1)');
  });

  it('非制御: ボタンで倍率が変わり、上限・下限で無効になる', () => {
    const onScaleChange = vi.fn();
    const { container } = render(
      <ImageViewer src={SRC} alt="x" maxScale={2} step={0.5} onScaleChange={onScaleChange} />,
    );
    const zoomIn = screen.getByRole('button', { name: '拡大' });
    const zoomOut = screen.getByRole('button', { name: '縮小' });
    expect(zoomOut).toBeDisabled();
    fireEvent.click(zoomIn);
    expect(onScaleChange).toHaveBeenLastCalledWith(1.5);
    expect(transform(container)).toContain('scale(1.5)');
    expect(screen.getByText('150%')).toBeInTheDocument();
    fireEvent.click(zoomIn);
    expect(zoomIn).toBeDisabled();
    fireEvent.click(zoomOut);
    expect(screen.getByText('150%')).toBeInTheDocument();
  });

  it('キー: + / - / 0 で倍率、矢印で位置（拡大中のみ）', () => {
    const { container } = render(<ImageViewer src={SRC} alt="x" panStep={10} />);
    const view = screen.getByRole('img');
    fireEvent.keyDown(view, { key: 'ArrowLeft' });
    expect(transform(container)).toBe('translate(0px) scale(1)');
    fireEvent.keyDown(view, { key: '+' });
    fireEvent.keyDown(view, { key: 'ArrowLeft' });
    fireEvent.keyDown(view, { key: 'ArrowDown' });
    expect(transform(container)).toBe('translate(10px, -10px) scale(1.5)');
    fireEvent.keyDown(view, { key: '-' });
    expect(transform(container)).toBe('translate(0px) scale(1)');
    fireEvent.keyDown(view, { key: '=' });
    fireEvent.keyDown(view, { key: 'ArrowRight' });
    fireEvent.keyDown(view, { key: '0' });
    expect(transform(container)).toBe('translate(0px) scale(1)');
  });

  it('ホイールで拡大・縮小し、既定のスクロールを止める', () => {
    const { container } = render(<ImageViewer src={SRC} alt="x" />);
    const view = screen.getByRole('img');
    const up = wheel(view, -100);
    expect(up.defaultPrevented).toBe(true);
    expect(screen.getByText('150%')).toBeInTheDocument();
    wheel(view, 100);
    expect(transform(container)).toContain('scale(1)');
  });

  it('ドラッグで位置が動く（拡大中のみ）', () => {
    const onPositionChange = vi.fn();
    const { container } = render(<ImageViewer src={SRC} alt="x" onPositionChange={onPositionChange} />);
    const view = screen.getByRole('img');
    fireEvent.pointerDown(view, { clientX: 10, clientY: 10 });
    fireEvent.pointerMove(view, { clientX: 30, clientY: 20 });
    expect(onPositionChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(view);

    fireEvent.click(screen.getByRole('button', { name: '拡大' }));
    fireEvent.pointerDown(view, { clientX: 10, clientY: 10 });
    expect(view).toHaveAttribute('data-dragging', 'true');
    fireEvent.pointerMove(view, { clientX: 30, clientY: 25 });
    expect(transform(container)).toBe('translate(20px, 15px) scale(1.5)');
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 20, y: 15 });
    fireEvent.pointerUp(view);
    expect(view).not.toHaveAttribute('data-dragging');
    fireEvent.pointerMove(view, { clientX: 90, clientY: 90 });
    expect(transform(container)).toBe('translate(20px, 15px) scale(1.5)');
  });

  it('「元に戻す」で倍率と位置が初期に戻る', () => {
    const { container } = render(<ImageViewer src={SRC} alt="x" defaultScale={2} defaultPosition={{ x: 5, y: 6 }} />);
    expect(transform(container)).toBe('translate(5px, 6px) scale(2)');
    fireEvent.click(screen.getByRole('button', { name: '元に戻す' }));
    expect(transform(container)).toBe('translate(0px) scale(1)');
    expect(screen.getByRole('button', { name: '元に戻す' })).toBeDisabled();
  });

  it('「元に戻す」は位置の変更通知を1回だけ呼ぶ（拡大中・位置ずれ／倍率そのまま・位置ずれ）', () => {
    const onPositionChange = vi.fn();
    const { unmount } = render(
      <ImageViewer src={SRC} alt="x" defaultScale={2} defaultPosition={{ x: 5, y: 6 }} onPositionChange={onPositionChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: '元に戻す' }));
    expect(onPositionChange).toHaveBeenCalledTimes(1);
    expect(onPositionChange).toHaveBeenCalledWith({ x: 0, y: 0 });
    unmount();

    const onPositionChange2 = vi.fn();
    render(<ImageViewer src={SRC} alt="x" defaultPosition={{ x: 5, y: 6 }} onPositionChange={onPositionChange2} />);
    fireEvent.click(screen.getByRole('button', { name: '元に戻す' }));
    expect(onPositionChange2).toHaveBeenCalledTimes(1);
    expect(onPositionChange2).toHaveBeenCalledWith({ x: 0, y: 0 });
  });

  it('制御: scale と position の持ち主は利用側', () => {
    const onScaleChange = vi.fn();
    const onPositionChange = vi.fn();
    const { container, rerender } = render(
      <ImageViewer
        src={SRC}
        alt="x"
        scale={2}
        position={{ x: 4, y: 4 }}
        onScaleChange={onScaleChange}
        onPositionChange={onPositionChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: '拡大' }));
    fireEvent.keyDown(screen.getByRole('img'), { key: 'ArrowUp' });
    expect(onScaleChange).toHaveBeenCalledWith(2.5);
    expect(onPositionChange).toHaveBeenCalledWith({ x: 4, y: 36 });
    expect(transform(container)).toBe('translate(4px, 4px) scale(2)');
    rerender(<ImageViewer src={SRC} alt="x" scale={3} position={{ x: 0, y: 0 }} />);
    expect(transform(container)).toBe('translate(0px) scale(3)');
  });

  it('disabled: 操作を受けず、ボタンも無効', () => {
    const onScaleChange = vi.fn();
    const { container } = render(<ImageViewer src={SRC} alt="x" disabled onScaleChange={onScaleChange} />);
    const view = screen.getByRole('img');
    expect(view).toHaveAttribute('aria-disabled', 'true');
    expect(view).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(view, { key: '+' });
    wheel(view, -100);
    expect(onScaleChange).not.toHaveBeenCalled();
    expect(transform(container)).toContain('scale(1)');
    screen.getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
  });

  it('className と任意属性を外枠へ渡す', () => {
    const { container } = render(<ImageViewer src={SRC} alt="x" className="extra" data-testid="v" />);
    expect(container.firstElementChild).toHaveClass('rgu-image-viewer', 'extra');
    expect(screen.getByTestId('v')).toBe(container.firstElementChild);
  });

  describe('パン範囲の制限（操作面 100×100・画像 100×100）', () => {
    const sizes = (view: [number, number], image: [number, number]) => {
      const define = (name: string, fn: (el: HTMLElement) => number) =>
        Object.defineProperty(HTMLElement.prototype, name, {
          configurable: true,
          get(this: HTMLElement) {
            return fn(this);
          },
        });
      const isImg = (el: HTMLElement) => el.tagName === 'IMG';
      define('clientWidth', (el) => (isImg(el) ? 0 : view[0]));
      define('clientHeight', (el) => (isImg(el) ? 0 : view[1]));
      define('offsetWidth', (el) => (isImg(el) ? image[0] : 0));
      define('offsetHeight', (el) => (isImg(el) ? image[1] : 0));
    };
    afterEach(() => {
      for (const n of ['clientWidth', 'clientHeight', 'offsetWidth', 'offsetHeight']) {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)[n];
      }
    });

    it('矢印キーは画像の端が操作面に入り込む手前で止まる', () => {
      sizes([100, 100], [100, 100]);
      const { container } = render(<ImageViewer src={SRC} alt="x" defaultScale={2} panStep={40} />);
      const view = screen.getByRole('img');
      // Scale 2 → limit is (100×2−100)/2 = 50
      fireEvent.keyDown(view, { key: 'ArrowLeft' });
      fireEvent.keyDown(view, { key: 'ArrowLeft' });
      fireEvent.keyDown(view, { key: 'ArrowLeft' });
      expect(parsed(container)).toEqual({ x: 50, y: 0, scale: 2 });
      fireEvent.keyDown(view, { key: 'ArrowDown' });
      fireEvent.keyDown(view, { key: 'ArrowDown' });
      fireEvent.keyDown(view, { key: 'ArrowDown' });
      expect(parsed(container)).toEqual({ x: 50, y: -50, scale: 2 });
    });

    it('ドラッグも範囲内に収まる', () => {
      sizes([100, 100], [100, 100]);
      const { container } = render(<ImageViewer src={SRC} alt="x" defaultScale={2} />);
      const view = screen.getByRole('img');
      fireEvent.pointerDown(view, { clientX: 0, clientY: 0 });
      fireEvent.pointerMove(view, { clientX: 500, clientY: -500 });
      expect(parsed(container)).toEqual({ x: 50, y: -50, scale: 2 });
    });

    it('縮小すると新しい倍率の範囲へ収め直し、下限では原点へ戻る', () => {
      sizes([100, 100], [100, 100]);
      const { container } = render(<ImageViewer src={SRC} alt="x" defaultScale={2} defaultPosition={{ x: 50, y: -50 }} />);
      fireEvent.click(screen.getByRole('button', { name: '縮小' }));
      // Scale 1.5 → limit 25
      expect(parsed(container)).toEqual({ x: 25, y: -25, scale: 1.5 });
      fireEvent.click(screen.getByRole('button', { name: '縮小' }));
      expect(parsed(container)).toEqual({ x: 0, y: 0, scale: 1 });
    });

    it('画像が操作面より小さい軸は動かせない', () => {
      sizes([100, 100], [100, 20]);
      const { container } = render(<ImageViewer src={SRC} alt="x" defaultScale={2} panStep={40} />);
      const view = screen.getByRole('img');
      fireEvent.keyDown(view, { key: 'ArrowUp' });
      fireEvent.keyDown(view, { key: 'ArrowLeft' });
      // Vertically 20×2 < 100 so 0; horizontally within the limit of 50
      expect(parsed(container)).toEqual({ x: 40, y: 0, scale: 2 });
    });

    it('「もどす」とキー 0 は範囲制限後も原点へ戻す', () => {
      sizes([100, 100], [100, 100]);
      const { container } = render(<ImageViewer src={SRC} alt="x" defaultScale={3} panStep={40} />);
      const view = screen.getByRole('img');
      fireEvent.keyDown(view, { key: 'ArrowLeft' });
      expect(parsed(container)).toEqual({ x: 40, y: 0, scale: 3 });
      fireEvent.click(screen.getByRole('button', { name: '元に戻す' }));
      expect(parsed(container)).toEqual({ x: 0, y: 0, scale: 1 });
      fireEvent.keyDown(view, { key: '+' });
      fireEvent.keyDown(view, { key: 'ArrowLeft' });
      fireEvent.keyDown(view, { key: '0' });
      expect(parsed(container)).toEqual({ x: 0, y: 0, scale: 1 });
    });

    it('制御モード: 範囲外の位置は範囲内へ収めて通知する', () => {
      sizes([100, 100], [100, 100]);
      const onPositionChange = vi.fn();
      render(<ImageViewer src={SRC} alt="x" scale={2} position={{ x: 40, y: 0 }} onPositionChange={onPositionChange} />);
      fireEvent.keyDown(screen.getByRole('img'), { key: 'ArrowLeft' });
      expect(onPositionChange).toHaveBeenCalledWith({ x: 50, y: 0 });
    });
  });

  it('CSS: 拡大中は掴める手、フォーカスはアクセント色の内側線', () => {
    expect(css).toMatch(/\[data-zoomed='true'\][^{]*\{[^}]*cursor: grab/);
    expect(css).toMatch(/viewport:focus-visible[^{]*\{[^}]*--rgu-color-accent/);
  });
});
