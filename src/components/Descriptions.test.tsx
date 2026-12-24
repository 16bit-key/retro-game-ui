import { render, screen } from '@testing-library/react';
import { Descriptions } from './Descriptions';

const items = [
  { label: '名前', value: 'ゆうしゃ' },
  { label: '職業', value: 'せんし' },
  { label: 'レベル', value: 12 },
];

describe('Descriptions', () => {
  it('ラベルと値を dt / dd のペアで描画する', () => {
    const { container } = render(<Descriptions items={items} />);
    expect(container.querySelectorAll('dt')).toHaveLength(3);
    expect(container.querySelectorAll('dd')).toHaveLength(3);
    expect(screen.getByText('名前').tagName).toBe('DT');
    expect(screen.getByText('ゆうしゃ').tagName).toBe('DD');
  });

  it('既定は 1 列、columns で列数を変えられる', () => {
    const { container, rerender } = render(<Descriptions items={items} />);
    const list = () => container.querySelector('dl') as HTMLElement;
    expect(list().style.gridTemplateColumns).toBe('repeat(1, minmax(0px, 1fr))');
    rerender(<Descriptions items={items} columns={3} />);
    expect(list().style.gridTemplateColumns).toBe('repeat(3, minmax(0px, 1fr))');
  });

  it('不正な列数は 1 列に丸める', () => {
    const { container } = render(<Descriptions items={items} columns={0} />);
    expect((container.querySelector('dl') as HTMLElement).style.gridTemplateColumns).toBe('repeat(1, minmax(0px, 1fr))');
  });

  it('title があれば見出しを出す', () => {
    render(<Descriptions items={items} title="ステータス" />);
    expect(screen.getByText('ステータス')).toHaveClass('rgu-descriptions__title');
  });
});
