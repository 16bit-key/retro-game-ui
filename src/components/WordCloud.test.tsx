import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { WordCloud } from './WordCloud';
import type { WordCloudWord } from './WordCloud';

const words: WordCloudWord[] = [
  { text: 'ねこ', weight: 10 },
  { text: 'いぬ', weight: 5 },
  { text: 'とり', weight: 1 },
];

describe('WordCloud', () => {
  it('ul.rgu-word-cloud として語を並べ、重みに応じた段階を付ける', () => {
    const { container } = render(<WordCloud words={words} />);
    expect(container.firstElementChild?.tagName).toBe('UL');
    expect(container.firstElementChild).toHaveClass('rgu-word-cloud');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('ねこ')).toHaveAttribute('data-level', '5');
    expect(screen.getByText('とり')).toHaveAttribute('data-level', '1');
    expect(Number(screen.getByText('いぬ').getAttribute('data-level'))).toBeGreaterThan(1);
  });

  it('重みが全て同じなら中間の段階になる', () => {
    render(
      <WordCloud
        words={[
          { text: 'a', weight: 3 },
          { text: 'b', weight: 3 },
        ]}
      />,
    );
    expect(screen.getByText('a')).toHaveAttribute('data-level', '3');
  });

  it('levels で段階数を変えられる', () => {
    render(<WordCloud words={words} levels={3} />);
    expect(screen.getByText('ねこ')).toHaveAttribute('data-level', '3');
  });

  it('sortByWeight で重みの大きい順に並ぶ', () => {
    render(<WordCloud words={[...words].reverse()} sortByWeight />);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['ねこ', 'いぬ', 'とり']);
  });

  it('onValueChange が無ければ語はボタンにならない', () => {
    render(<WordCloud words={words} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('非制御: 語を押すと選択され、もう一度で解除される', () => {
    const onValueChange = vi.fn();
    render(<WordCloud words={words} onValueChange={onValueChange} />);
    const cat = screen.getByRole('button', { name: 'ねこ' });
    expect(cat).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(cat);
    expect(cat).toHaveAttribute('aria-pressed', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith('ねこ');
    fireEvent.click(cat);
    expect(cat).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('defaultValue で初期選択できる', () => {
    render(<WordCloud words={words} defaultValue="いぬ" onValueChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'いぬ' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御: value が選択を決め、親が更新するまで変わらない', () => {
    const onValueChange = vi.fn();
    render(<WordCloud words={words} value="ねこ" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'いぬ' }));
    expect(onValueChange).toHaveBeenCalledWith('いぬ');
    expect(screen.getByRole('button', { name: 'ねこ' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'いぬ' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御: 親の state で更新できる', () => {
    function Host() {
      const [v, setV] = useState<string | null>(null);
      return <WordCloud words={words} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: 'とり' }));
    expect(screen.getByRole('button', { name: 'とり' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('id を指定した語は id で選択される', () => {
    const onValueChange = vi.fn();
    render(<WordCloud words={[{ text: 'ねこ', weight: 1, id: 'cat' }]} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'ねこ' }));
    expect(onValueChange).toHaveBeenCalledWith('cat');
  });

  it('disabled では語を押せず、aria-disabled が付く', () => {
    const onValueChange = vi.fn();
    const { container } = render(<WordCloud words={words} onValueChange={onValueChange} disabled />);
    expect(container.firstElementChild).toHaveAttribute('aria-disabled', 'true');
    expect(container.firstElementChild).toHaveClass('rgu-word-cloud--disabled');
    expect(screen.queryByRole('button')).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('words が空でも壊れず、語を持たない ul だけが表示される', () => {
    const { container } = render(<WordCloud words={[]} />);
    expect(container.firstElementChild?.tagName).toBe('UL');
    expect(container.firstElementChild).toHaveClass('rgu-word-cloud');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('className と追加の属性を受け付ける', () => {
    const { container } = render(<WordCloud words={words} className="extra" aria-label="よく出る語" />);
    expect(container.firstElementChild).toHaveClass('rgu-word-cloud', 'extra');
    expect(container.firstElementChild).toHaveAttribute('aria-label', 'よく出る語');
  });
});
