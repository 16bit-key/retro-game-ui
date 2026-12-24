import { render, screen } from '@testing-library/react';
import { Timeline } from './Timeline';

const items = [
  { title: '出発', time: '08:00', content: '村を出る' },
  { title: '到着', time: '12:00', current: true },
  { title: '帰還' },
];

describe('Timeline', () => {
  it('ordered list として項目を順に描画する', () => {
    render(<Timeline items={items} aria-label="旅程" />);
    expect(screen.getByRole('list', { name: '旅程' })).toHaveClass('rgu-timeline');
    const entries = screen.getAllByRole('listitem');
    expect(entries).toHaveLength(3);
    expect(entries[0]).toHaveTextContent('出発');
    expect(entries[2]).toHaveTextContent('帰還');
  });

  it('時刻と本文は指定した項目だけに出す', () => {
    const { container } = render(<Timeline items={items} />);
    expect(container.querySelectorAll('.rgu-timeline__time')).toHaveLength(2);
    expect(container.querySelectorAll('.rgu-timeline__content')).toHaveLength(1);
    expect(screen.getByText('08:00')).toBeInTheDocument();
    expect(screen.getByText('村を出る')).toBeInTheDocument();
  });

  it('current の項目に aria-current を付ける', () => {
    render(<Timeline items={items} />);
    const entries = screen.getAllByRole('listitem');
    expect(entries[1]).toHaveAttribute('aria-current', 'step');
    expect(entries[0]).not.toHaveAttribute('aria-current');
  });

  it('点は装飾として隠す', () => {
    const { container } = render(<Timeline items={items} />);
    for (const dot of container.querySelectorAll('.rgu-timeline__dot')) {
      expect(dot).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('項目が空でも描画できる', () => {
    render(<Timeline items={[]} aria-label="空" />);
    expect(screen.getByRole('list', { name: '空' })).toBeEmptyDOMElement();
  });
});
