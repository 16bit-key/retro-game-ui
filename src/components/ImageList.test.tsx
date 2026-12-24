import { fireEvent, render, screen } from '@testing-library/react';
import { ImageList } from './ImageList';

const items = [
  { src: 'a.png', alt: 'あ', caption: 'ひとつめ' },
  { src: 'b.png', alt: 'い' },
  { src: 'c.png', alt: 'う' },
];

describe('ImageList', () => {
  it('list として項目を描画する', () => {
    render(<ImageList items={items} aria-label="ギャラリー" />);
    expect(screen.getByRole('list', { name: 'ギャラリー' })).toHaveClass('rgu-imagelist');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByAltText('あ')).toHaveAttribute('src', 'a.png');
  });

  it('caption がある項目だけ説明を出す', () => {
    const { container } = render(<ImageList items={items} />);
    const captions = container.querySelectorAll('.rgu-imagelist__caption');
    expect(captions).toHaveLength(1);
    expect(captions[0]).toHaveTextContent('ひとつめ');
  });

  it('columns・gap を CSS 変数で渡す', () => {
    render(<ImageList items={items} columns={4} gap="var(--rgu-space-3)" aria-label="g" />);
    const list = screen.getByRole('list');
    expect(list.style.getPropertyValue('--rgu-imagelist-columns')).toBe('4');
    expect(list.style.getPropertyValue('--rgu-imagelist-gap')).toBe('var(--rgu-space-3)');
  });

  it('未指定のときは CSS 変数を上書きしない', () => {
    render(<ImageList items={items} aria-label="g" />);
    const list = screen.getByRole('list');
    expect(list.style.getPropertyValue('--rgu-imagelist-columns')).toBe('');
    expect(list.style.getPropertyValue('--rgu-imagelist-gap')).toBe('');
  });

  it('列数は 1 以上の整数に丸める', () => {
    render(<ImageList items={items} columns={0} aria-label="g" />);
    expect(screen.getByRole('list').style.getPropertyValue('--rgu-imagelist-columns')).toBe('1');
  });

  it('各画像は個別に失敗表示へ切り替わる', () => {
    render(<ImageList items={items} />);
    fireEvent.error(screen.getByAltText('い'));
    expect(screen.getByRole('img', { name: 'い' })).toHaveClass('rgu-image__fallback');
    expect(screen.getByAltText('あ')).toBeInTheDocument();
  });

  it('各画像に縦横比を与える（既定 1）', () => {
    const { container, rerender } = render(<ImageList items={items} />);
    expect((container.querySelector('.rgu-image') as HTMLElement).style.aspectRatio).toBe('1 / 1');
    rerender(<ImageList items={items} aspectRatio="4 / 3" />);
    expect((container.querySelector('.rgu-image') as HTMLElement).style.aspectRatio).toBe('4 / 3');
  });
});
