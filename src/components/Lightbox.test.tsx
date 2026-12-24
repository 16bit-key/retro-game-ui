import { fireEvent, render, screen } from '@testing-library/react';
import { Lightbox } from './Lightbox';

const items = [
  { src: 'a.png', alt: '一枚目', caption: 'いちまいめ' },
  { src: 'b.png', alt: '二枚目' },
  { src: 'c.png', alt: '三枚目' },
];

describe('Lightbox', () => {
  it('閉じているときは何も描画しない', () => {
    const { container } = render(<Lightbox items={items} open={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('開くと dialog に画像・キャプション・位置表示を出し、フォーカスを受ける', () => {
    render(<Lightbox items={items} open />);
    const dialog = screen.getByRole('dialog', { name: '画像表示' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveFocus();
    expect(screen.getByRole('img', { name: '一枚目' })).toHaveAttribute('src', 'a.png');
    expect(screen.getByText('いちまいめ')).toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
  });

  it('非制御: 前へ・次へで移り、端では無効になる', () => {
    const onIndexChange = vi.fn();
    render(<Lightbox items={items} open onIndexChange={onIndexChange} />);
    expect(screen.getByRole('button', { name: '前へ' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(screen.getByRole('img', { name: '二枚目' })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(screen.getByRole('button', { name: '次へ' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '前へ' }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
  });

  it('左右キーで移動する', () => {
    render(<Lightbox items={items} open defaultIndex={1} />);
    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
  });

  it('制御: index が持ち主で、移動は onIndexChange へ通知するだけ', () => {
    const onIndexChange = vi.fn();
    const { rerender } = render(<Lightbox items={items} open index={0} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    rerender(<Lightbox items={items} open index={2} onIndexChange={onIndexChange} />);
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
  });

  it('閉じるボタン・Esc・覆いのクリックで onClose。画像のクリックでは呼ばれない', () => {
    const onClose = vi.fn();
    render(<Lightbox items={items} open onClose={onClose} />);
    fireEvent.click(screen.getByRole('img'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('閉じたとき、開く前にフォーカスのあった要素へ戻す', () => {
    const { rerender } = render(
      <div>
        <button>きっかけ</button>
        <Lightbox items={items} open={false} />
      </div>,
    );
    const opener = screen.getByRole('button', { name: 'きっかけ' });
    opener.focus();
    rerender(
      <div>
        <button>きっかけ</button>
        <Lightbox items={items} open />
      </div>,
    );
    expect(screen.getByRole('dialog')).toHaveFocus();
    rerender(
      <div>
        <button>きっかけ</button>
        <Lightbox items={items} open={false} />
      </div>,
    );
    expect(opener).toHaveFocus();
  });

  it('Tab／Shift+Tab は内側で循環する', () => {
    render(<Lightbox items={items} open />);
    const close = screen.getByRole('button', { name: '閉じる' });
    const next = screen.getByRole('button', { name: '次へ' });
    next.focus();
    fireEvent.keyDown(next, { key: 'Tab' });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
    expect(next).toHaveFocus();
  });

  it('items が空なら描画しない', () => {
    const { container } = render(<Lightbox items={[]} open />);
    expect(container).toBeEmptyDOMElement();
  });
});
