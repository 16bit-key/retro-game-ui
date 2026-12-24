import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';
import type { BadgeTone } from './Badge';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const badgeCss = readCss('components/badge.css');

describe('Badge', () => {
  it('span.rgu-badge として描画し、既定の tone は normal', () => {
    render(<Badge>NEW</Badge>);
    const badge = screen.getByText('NEW');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveClass('rgu-badge', 'rgu-badge--normal');
  });

  it.each<BadgeTone>(['normal', 'accent', 'success', 'warning', 'danger'])('tone=%s の修飾クラスが付く', (tone) => {
    render(<Badge tone={tone}>x</Badge>);
    expect(screen.getByText('x')).toHaveClass(`rgu-badge--${tone}`);
  });

  it('className と追加の属性を受け付ける', () => {
    render(
      <Badge className="extra" title="ひみつ">
        x
      </Badge>,
    );
    const badge = screen.getByText('x');
    expect(badge).toHaveClass('rgu-badge', 'extra');
    expect(badge).toHaveAttribute('title', 'ひみつ');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + badgeCss);
    render(
      <ThemeProvider>
        <Badge tone="success">x</Badge>
      </ThemeProvider>,
    );
    const badge = screen.getByText('x');
    expect(resolveToken(badge, '--rgu-color-success')).toBe('#43b04c');
    expect(resolveToken(badge, '--rgu-color-warning')).toBe('#e8c33a');
    expect(resolveToken(badge, '--rgu-color-danger')).toBe('#ef5340');
  });
});
