import { render, screen, within } from '@testing-library/react';
import { List } from './List';

const items = [
  { key: 'a', title: 'ゆうしゃ', subtitle: 'レベル 12', prepend: <i data-testid="pre">P</i>, append: <b data-testid="app">A</b> },
  { key: 'b', title: 'まほうつかい' },
];

describe('List', () => {
  it('list の中に項目を並べ、見出し・副題・前後の飾りを出す', () => {
    const { container } = render(<List heading="パーティ" items={items} />);
    expect(container.firstElementChild).toHaveClass('rgu-list');
    expect(screen.getByText('パーティ')).toHaveClass('rgu-list__heading');
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByText('ゆうしゃ')).toHaveClass('rgu-list__title');
    expect(within(rows[0]!).getByText('レベル 12')).toHaveClass('rgu-list__subtitle');
    expect(within(rows[0]!).getByTestId('pre')).toBeInTheDocument();
    expect(within(rows[0]!).getByTestId('app')).toBeInTheDocument();
  });

  it('飾り・副題・見出しが無ければ出さない', () => {
    const { container } = render(<List items={[items[1]!]} />);
    expect(container.querySelector('.rgu-list__heading')).toBeNull();
    expect(container.querySelector('.rgu-list__subtitle')).toBeNull();
    expect(container.querySelector('.rgu-list__prepend')).toBeNull();
    expect(container.querySelector('.rgu-list__append')).toBeNull();
  });

  it('選択のための role や aria-selected を持たない', () => {
    render(<List items={items} />);
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(document.querySelector('[aria-selected]')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
