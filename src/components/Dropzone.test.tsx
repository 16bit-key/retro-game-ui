import { fireEvent, render, screen } from '@testing-library/react';
import { Dropzone } from './Dropzone';

const file = (name: string) => new File(['x'], name, { type: 'text/plain' });
const zone = () => screen.getByRole('button');
const native = (container: HTMLElement) => container.querySelector('input[type="file"]') as HTMLInputElement;

describe('Dropzone', () => {
  it('role=button でフォーカスでき、案内文を描画する', () => {
    render(<Dropzone />);
    expect(zone()).toHaveClass('rgu-dropzone');
    expect(zone()).toHaveAttribute('tabindex', '0');
    expect(screen.getByText(/ドロップ/)).toHaveClass('rgu-dropzone__content');
  });

  it('children で案内文を差し替えられる', () => {
    render(<Dropzone>ここへどうぞ</Dropzone>);
    expect(screen.getByText('ここへどうぞ')).toBeInTheDocument();
  });

  it('ドラッグ中は data-dragging が付き、離れる・ドロップで外れる', () => {
    render(<Dropzone />);
    fireEvent.dragEnter(zone());
    expect(zone()).toHaveAttribute('data-dragging');
    fireEvent.dragLeave(zone());
    expect(zone()).not.toHaveAttribute('data-dragging');
    fireEvent.dragOver(zone());
    expect(zone()).toHaveAttribute('data-dragging');
    fireEvent.drop(zone(), { dataTransfer: { files: [] } });
    expect(zone()).not.toHaveAttribute('data-dragging');
  });

  it('ドロップで onDrop に File の配列を渡す（multiple でなければ先頭だけ）', () => {
    const onDrop = vi.fn();
    const { rerender } = render(<Dropzone onDrop={onDrop} />);
    fireEvent.drop(zone(), { dataTransfer: { files: [file('a'), file('b')] } });
    expect(onDrop).toHaveBeenLastCalledWith([expect.objectContaining({ name: 'a' })]);
    rerender(<Dropzone onDrop={onDrop} multiple />);
    fireEvent.drop(zone(), { dataTransfer: { files: [file('a'), file('b')] } });
    expect(onDrop).toHaveBeenLastCalledWith([expect.objectContaining({ name: 'a' }), expect.objectContaining({ name: 'b' })]);
  });

  it('ファイルの無いドロップでは onDrop を呼ばない', () => {
    const onDrop = vi.fn();
    render(<Dropzone onDrop={onDrop} />);
    fireEvent.drop(zone(), { dataTransfer: { files: [] } });
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('クリック・Enter・Space でファイル選択を開く', () => {
    const { container } = render(<Dropzone />);
    const click = vi.spyOn(native(container), 'click');
    fireEvent.click(zone());
    fireEvent.keyDown(zone(), { key: 'Enter' });
    fireEvent.keyDown(zone(), { key: ' ' });
    fireEvent.keyDown(zone(), { key: 'a' });
    expect(click).toHaveBeenCalledTimes(3);
  });

  it('選択ダイアログで選んだファイルも onDrop へ渡す。accept・multiple は input へ渡る', () => {
    const onDrop = vi.fn();
    const { container } = render(<Dropzone onDrop={onDrop} accept="image/*" multiple />);
    expect(native(container)).toHaveAttribute('accept', 'image/*');
    expect(native(container)).toHaveAttribute('multiple');
    fireEvent.change(native(container), { target: { files: [file('a.png')] } });
    expect(onDrop).toHaveBeenCalledWith([expect.objectContaining({ name: 'a.png' })]);
  });

  it('disabled ならドロップもクリックも受けない', () => {
    const onDrop = vi.fn();
    const { container } = render(<Dropzone onDrop={onDrop} disabled />);
    const click = vi.spyOn(native(container), 'click');
    expect(zone()).toHaveAttribute('aria-disabled', 'true');
    expect(zone()).toHaveAttribute('tabindex', '-1');
    fireEvent.dragEnter(zone());
    expect(zone()).not.toHaveAttribute('data-dragging');
    fireEvent.drop(zone(), { dataTransfer: { files: [file('a')] } });
    fireEvent.click(zone());
    fireEvent.keyDown(zone(), { key: 'Enter' });
    expect(onDrop).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  });
});
