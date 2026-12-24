import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import { SlideWindow } from './SlideWindow';
import { readCss } from '../test/readCss';

const panes = [
  { value: 'a', content: '面A' },
  { value: 'b', content: '面B' },
  { value: 'c', content: '面C' },
];

describe('SlideWindow', () => {
  it('value に合う面だけを描画し、見出し（tab）は持たない', () => {
    const { container } = render(<SlideWindow panes={panes} value="b" />);
    expect(container.firstElementChild).toHaveClass('rgu-slide-window');
    expect(screen.getByText('面B')).toBeInTheDocument();
    expect(screen.queryByText('面A')).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByRole('tablist')).toBeNull();
  });

  it('value に合う面が無ければ何も描画しない', () => {
    const { container } = render(<SlideWindow panes={panes} value="zzz" />);
    expect(container.firstElementChild?.children).toHaveLength(0);
  });

  it('送り方向を data-direction に出す（後ろへ=forward／前へ=backward）', () => {
    const { rerender } = render(<SlideWindow panes={panes} value="a" />);
    expect(screen.getByText('面A')).toHaveAttribute('data-direction', 'none');
    rerender(<SlideWindow panes={panes} value="c" />);
    expect(screen.getByText('面C')).toHaveAttribute('data-direction', 'forward');
    rerender(<SlideWindow panes={panes} value="b" />);
    expect(screen.getByText('面B')).toHaveAttribute('data-direction', 'backward');
  });

  it('StrictMode 配下でも送り方向が付く', () => {
    const { rerender } = render(<SlideWindow panes={panes} value="a" />, { wrapper: StrictMode });
    rerender(<SlideWindow panes={panes} value="c" />);
    expect(screen.getByText('面C')).toHaveAttribute('data-direction', 'forward');
    rerender(<SlideWindow panes={panes} value="b" />);
    expect(screen.getByText('面B')).toHaveAttribute('data-direction', 'backward');
  });

  it('横移動の所要時間はトークン参照で、動きを減らす設定では無効になる', () => {
    const css = readCss('components/slide-window.css');
    expect(css).toContain('var(--rgu-slide-duration)');
    expect(css).toContain('prefers-reduced-motion');
  });
});
