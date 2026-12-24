import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('記号・見出し・説明・アクションを描画する', () => {
    render(
      <EmptyState
        icon="∅"
        title="空です"
        description="何もありません"
        actions={<button type="button">追加</button>}
      />,
    );
    expect(screen.getByText('空です')).toHaveClass('rgu-empty-state__title');
    expect(screen.getByText('何もありません')).toHaveClass('rgu-empty-state__description');
    expect(screen.getByText('∅')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: '追加' }).closest('.rgu-empty-state__actions')).not.toBeNull();
  });

  it('指定の無い要素は出さない', () => {
    const { container } = render(<EmptyState />);
    expect(container.querySelector('.rgu-empty-state')).not.toBeNull();
    expect(container.querySelector('.rgu-empty-state__icon')).toBeNull();
    expect(container.querySelector('.rgu-empty-state__title')).toBeNull();
    expect(container.querySelector('.rgu-empty-state__description')).toBeNull();
    expect(container.querySelector('.rgu-empty-state__actions')).toBeNull();
  });

  it('children を body に描画し、className を受け渡す', () => {
    render(<EmptyState className="extra">補足</EmptyState>);
    expect(screen.getByText('補足')).toHaveClass('rgu-empty-state__body');
    expect(screen.getByText('補足').parentElement).toHaveClass('rgu-empty-state', 'extra');
  });
});
