import { render, screen } from '@testing-library/react';
import { ScrollArea } from './ScrollArea';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const scrollareaCss = readCss('components/scrollarea.css');

describe('ScrollArea', () => {
  it('div.rgu-scrollarea を region として描画し、label を aria-label に結ぶ', () => {
    render(<ScrollArea label="ログ">本文</ScrollArea>);
    const region = screen.getByRole('region', { name: 'ログ' });
    expect(region).toHaveClass('rgu-scrollarea');
    expect(region).toHaveTextContent('本文');
  });

  it('label が無ければ aria-label を付けない', () => {
    render(<ScrollArea>本文</ScrollArea>);
    expect(document.querySelector('.rgu-scrollarea')).not.toHaveAttribute('aria-label');
  });

  it('tabIndex は既定 0 で、props で上書きできる', () => {
    const { rerender } = render(<ScrollArea label="a">x</ScrollArea>);
    expect(screen.getByRole('region')).toHaveAttribute('tabindex', '0');
    rerender(
      <ScrollArea label="a" tabIndex={-1}>
        x
      </ScrollArea>,
    );
    expect(screen.getByRole('region')).toHaveAttribute('tabindex', '-1');
  });

  it('style（高さ）と className を受け付ける', () => {
    render(
      <ScrollArea label="a" style={{ maxHeight: '120px' }} className="extra">
        x
      </ScrollArea>,
    );
    const region = screen.getByRole('region');
    expect(region.style.maxHeight).toBe('120px');
    expect(region).toHaveClass('rgu-scrollarea', 'extra');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + scrollareaCss);
    render(
      <ThemeProvider>
        <ScrollArea label="a">x</ScrollArea>
      </ThemeProvider>,
    );
    const region = screen.getByRole('region');
    expect(resolveToken(region, '--rgu-scroll-track')).toBe('#14142c');
    expect(resolveToken(region, '--rgu-scroll-thumb')).toBe('#8a86b8');
  });
});
