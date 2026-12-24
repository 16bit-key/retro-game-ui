import { fireEvent, render, screen } from '@testing-library/react';
import { Image } from './Image';
import { readCss } from '../test/readCss';

const imageCss = readCss('components/image.css');

const rootOf = (container: HTMLElement) => container.querySelector('.rgu-image') as HTMLElement;

describe('Image', () => {
  it('読み込み中は img を出し、状態を loading にする', () => {
    const { container } = render(<Image src="a.png" alt="たて" />);
    expect(screen.getByAltText('たて')).toHaveAttribute('src', 'a.png');
    expect(rootOf(container)).toHaveAttribute('data-state', 'loading');
  });

  it('load で loaded になる', () => {
    const { container } = render(<Image src="a.png" alt="たて" />);
    fireEvent.load(screen.getByAltText('たて'));
    expect(rootOf(container)).toHaveAttribute('data-state', 'loaded');
  });

  it('失敗時は記号＋文言の代替表示にし、alt を名前にする', () => {
    const onError = vi.fn();
    const { container } = render(<Image src="a.png" alt="たて" onError={onError} />);
    fireEvent.error(screen.getByAltText('たて'));
    expect(onError).toHaveBeenCalled();
    expect(rootOf(container)).toHaveAttribute('data-state', 'error');
    const fallback = screen.getByRole('img', { name: 'たて' });
    expect(fallback).toHaveClass('rgu-image__fallback');
    expect(fallback.querySelector('.rgu-image__mark')).toHaveAttribute('aria-hidden', 'true');
    expect(fallback).toHaveTextContent('画像を読み込めません');
    expect(container.querySelector('img')).toBeNull();
  });

  it('fallback で文言を差し替えられる', () => {
    render(<Image src="a.png" alt="たて" fallback="なし" />);
    fireEvent.error(screen.getByAltText('たて'));
    expect(screen.getByRole('img', { name: 'たて' })).toHaveTextContent('なし');
  });

  it('src が無ければ代替表示にする', () => {
    render(<Image alt="たて" />);
    expect(screen.getByRole('img', { name: 'たて' })).toHaveClass('rgu-image__fallback');
  });

  it('src が変わると読み込み中に戻る', () => {
    const { container, rerender } = render(<Image src="a.png" alt="たて" />);
    fireEvent.error(screen.getByAltText('たて'));
    rerender(<Image src="b.png" alt="たて" />);
    expect(rootOf(container)).toHaveAttribute('data-state', 'loading');
    expect(screen.getByAltText('たて')).toHaveAttribute('src', 'b.png');
  });

  it('aspectRatio を領域の縦横比にする', () => {
    const { container, rerender } = render(<Image src="a.png" alt="たて" aspectRatio="16 / 9" />);
    expect(rootOf(container).style.aspectRatio).toBe('16 / 9');
    rerender(<Image src="a.png" alt="たて" aspectRatio={1} />);
    expect(rootOf(container).style.aspectRatio).toBe('1 / 1');
  });

  it('fit を属性で表す（既定 cover）', () => {
    const { container, rerender } = render(<Image src="a.png" alt="たて" />);
    expect(rootOf(container)).toHaveAttribute('data-fit', 'cover');
    rerender(<Image src="a.png" alt="たて" fit="contain" />);
    expect(rootOf(container)).toHaveAttribute('data-fit', 'contain');
  });

  it('CSS: 失敗時の記号をトークンから取る', () => {
    expect(imageCss).toContain('var(--rgu-image-fallback-content)');
  });
});
