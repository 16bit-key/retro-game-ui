import { render, screen } from '@testing-library/react';
import { ThemeProvider } from './ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');

describe('ThemeProvider', () => {
  it('既定でテーマ属性を付けて子を描画する', () => {
    render(
      <ThemeProvider data-testid="root">
        <span>child</span>
      </ThemeProvider>,
    );
    expect(screen.getByTestId('root')).toHaveAttribute('data-rgu-theme', 'classic-16');
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('theme props でテーマ id を切り替えられる', () => {
    render(<ThemeProvider theme="other-theme" data-testid="root" />);
    expect(screen.getByTestId('root')).toHaveAttribute('data-rgu-theme', 'other-theme');
  });

  it('テーマ属性の配下でトークンが効き、別 id の配下では効かない', () => {
    injectCss(classic16);
    render(
      <>
        <ThemeProvider data-testid="on">
          <i data-testid="inner" />
        </ThemeProvider>
        <ThemeProvider theme="unknown" data-testid="off" />
      </>,
    );
    const on = resolveToken(screen.getByTestId('inner'), '--rgu-color-bg');
    const off = resolveToken(screen.getByTestId('off'), '--rgu-color-bg');
    expect(on).toBe('#1c1c40');
    expect(off).toBe('');
  });
});
