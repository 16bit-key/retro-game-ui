import { render } from '@testing-library/react';
import { Highlight } from './Highlight';

const marks = (container: HTMLElement) => Array.from(container.querySelectorAll('mark')).map((m) => m.textContent);

describe('Highlight', () => {
  it('一致部分を mark で強調する', () => {
    const { container } = render(<Highlight query="ポーション">ポーションとハイポーション</Highlight>);
    expect(marks(container)).toEqual(['ポーション', 'ポーション']);
    expect(container.firstChild).toHaveTextContent('ポーションとハイポーション');
  });

  it('大文字小文字を区別しない', () => {
    const { container } = render(<Highlight query="sword">Iron SWORD</Highlight>);
    expect(marks(container)).toEqual(['SWORD']);
  });

  it('複数の語を受け、重なるときは長い語を優先する', () => {
    const { container } = render(<Highlight query={['ポ', 'ポーション']}>ポーション</Highlight>);
    expect(marks(container)).toEqual(['ポーション']);
  });

  it('空文字の語は無視し、一致が無ければ mark を出さない', () => {
    const { container, rerender } = render(<Highlight query="">あいう</Highlight>);
    expect(marks(container)).toEqual([]);
    expect(container.firstChild).toHaveTextContent('あいう');
    rerender(<Highlight query="zzz">あいう</Highlight>);
    expect(marks(container)).toEqual([]);
  });

  it('正規表現の特殊文字を文字として扱う', () => {
    const { container } = render(<Highlight query="a.b">a.b axb</Highlight>);
    expect(marks(container)).toEqual(['a.b']);
  });
});
