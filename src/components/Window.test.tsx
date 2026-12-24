import { render, screen } from '@testing-library/react';
import { Window } from './Window';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const windowCss = readCss('components/window.css');

describe('Window', () => {
  it('子要素を描画する', () => {
    render(<Window>本文</Window>);
    expect(screen.getByText('本文')).toBeInTheDocument();
  });

  it('title を渡すと見出しとして表示し、無ければ出さない', () => {
    const { rerender } = render(<Window title="ステータス">本文</Window>);
    expect(screen.getByRole('heading', { name: 'ステータス' })).toBeInTheDocument();
    rerender(<Window>本文</Window>);
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('className と任意の属性を反映する', () => {
    render(
      <Window className="extra" data-testid="w">
        x
      </Window>,
    );
    const el = screen.getByTestId('w');
    expect(el).toHaveClass('rgu-window', 'extra');
  });

  it('テーマ属性配下で、トークンを参照する枠のスタイルが解決される', () => {
    injectCss(classic16 + windowCss);
    render(
      <ThemeProvider>
        <Window data-testid="w">x</Window>
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByTestId('w'), '--rgu-border-width')).toBe('4px');
  });
});
