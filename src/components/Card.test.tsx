import { render, screen } from '@testing-library/react';
import { Card } from './Card';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const cardCss = readCss('components/card.css');

describe('Card', () => {
  it('article として本文を描画する', () => {
    render(<Card>本文</Card>);
    const card = screen.getByRole('article');
    expect(card).toHaveClass('rgu-card');
    expect(card.querySelector('.rgu-card__body')).toHaveTextContent('本文');
  });

  it('見出し・メディア・本文・アクションの順に領域を並べる', () => {
    render(
      <Card header="見出し" media={<span>図</span>} actions={<button type="button">ひらく</button>}>
        本文
      </Card>,
    );
    const classes = Array.from(screen.getByRole('article').children).map((el) => el.className);
    expect(classes).toEqual(['rgu-card__header', 'rgu-card__media', 'rgu-card__body', 'rgu-card__actions']);
  });

  it('指定した領域だけを描画する', () => {
    render(<Card header="見出し">本文</Card>);
    const card = screen.getByRole('article');
    expect(card.querySelector('.rgu-card__header')).not.toBeNull();
    expect(card.querySelector('.rgu-card__media')).toBeNull();
    expect(card.querySelector('.rgu-card__actions')).toBeNull();
  });

  it('className と属性を引き継ぐ', () => {
    render(
      <Card className="extra" aria-label="カード">
        本文
      </Card>,
    );
    expect(screen.getByRole('article', { name: 'カード' })).toHaveClass('rgu-card', 'extra');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + cardCss);
    render(
      <ThemeProvider>
        <Card>本文</Card>
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('article'), '--rgu-color-bg')).toBe('#1c1c40');
  });
});
