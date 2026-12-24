import { render, screen } from '@testing-library/react';
import { Result } from './Result';
import type { ResultTone } from './Result';

describe('Result', () => {
  it('既定は info で role="status"', () => {
    render(<Result title="結果" />);
    expect(screen.getByRole('status')).toHaveClass('rgu-result', 'rgu-result--info');
  });

  it.each<[ResultTone, string, string]>([
    ['info', 'status', 'i'],
    ['success', 'status', '✓'],
    ['warning', 'status', '!'],
    ['danger', 'alert', '✕'],
  ])('tone=%s のとき role=%s と既定の記号 %s になる', (tone, role, glyph) => {
    render(<Result tone={tone} title="t" />);
    const el = screen.getByRole(role);
    expect(el).toHaveClass(`rgu-result--${tone}`);
    expect(el.querySelector('.rgu-result__icon')).toHaveTextContent(glyph);
  });

  it('icon で記号を差し替えられ、記号は読み上げ対象外', () => {
    render(<Result icon="★" title="t" />);
    const icon = screen.getByText('★');
    expect(icon).toHaveClass('rgu-result__icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('見出し・説明・アクションを出し、無いものは出さない', () => {
    const { rerender } = render(<Result />);
    expect(document.querySelector('.rgu-result__title')).toBeNull();
    expect(document.querySelector('.rgu-result__description')).toBeNull();
    expect(document.querySelector('.rgu-result__actions')).toBeNull();
    rerender(<Result title="完了" description="説明" actions={<button type="button">次へ</button>} />);
    expect(screen.getByText('完了')).toHaveClass('rgu-result__title');
    expect(screen.getByText('説明')).toHaveClass('rgu-result__description');
    expect(screen.getByRole('button', { name: '次へ' }).closest('.rgu-result__actions')).not.toBeNull();
  });
});
