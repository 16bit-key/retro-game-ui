import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CodeHighlight, tokenizeLine } from './CodeHighlight';

describe('tokenizeLine', () => {
  it('js のキーワード・文字列・数値・コメントを分ける', () => {
    const tokens = tokenizeLine('const a = "x"; // memo 1', 'js');
    expect(tokens.find((t) => t.text === 'const')?.type).toBe('keyword');
    expect(tokens.find((t) => t.text === '"x"')?.type).toBe('string');
    expect(tokens.find((t) => t.type === 'comment')?.text).toBe('// memo 1');
  });

  it('数値と python の # コメント', () => {
    const tokens = tokenizeLine('x = 42 # c', 'py');
    expect(tokens.find((t) => t.text === '42')?.type).toBe('number');
    expect(tokens.find((t) => t.type === 'comment')?.text).toBe('# c');
  });

  it('未知の言語は無着色、空行は空', () => {
    expect(tokenizeLine('const a', 'unknown')).toEqual([{ type: 'plain', text: 'const a' }]);
    expect(tokenizeLine('', undefined)).toEqual([]);
  });

  it('文字列中のコメント記号はコメントにしない', () => {
    const tokens = tokenizeLine('a = "// no"', 'js');
    expect(tokens.some((t) => t.type === 'comment')).toBe(false);
  });
});

describe('CodeHighlight', () => {
  it('行ごとに描画し、元のコード文字列を保つ', () => {
    const { container } = render(<CodeHighlight code={'const a = 1;\nreturn a;'} language="js" />);
    expect(container.firstElementChild).toHaveClass('rgu-code-highlight');
    expect(container.querySelectorAll('.rgu-code-highlight__line')).toHaveLength(2);
    expect(container.querySelector('code')).toHaveClass('language-js');
    expect(container.querySelector('code')?.textContent).toBe('const a = 1;return a;');
    expect(container.querySelector('.rgu-code-highlight__token--keyword')?.textContent).toBe('const');
  });

  it('lineNumbers で行番号を出し、読み上げ対象から外す', () => {
    const { container } = render(<CodeHighlight code={'a\nb\nc'} lineNumbers />);
    const nos = container.querySelectorAll('.rgu-code-highlight__no');
    expect([...nos].map((n) => n.textContent)).toEqual(['1', '2', '3']);
    expect(nos[0]).toHaveAttribute('aria-hidden', 'true');
  });

  it('既定では行番号と見出しを出さない', () => {
    const { container } = render(<CodeHighlight code="a" />);
    expect(container.querySelector('.rgu-code-highlight__no')).toBeNull();
    expect(container.querySelector('.rgu-code-highlight__header')).toBeNull();
  });

  it('title が出て、文字列ならコード領域の名前になりキーボードで届く', () => {
    render(<CodeHighlight code="a" title="サンプル" />);
    expect(screen.getByText('サンプル')).toHaveClass('rgu-code-highlight__title');
    const pre = screen.getByLabelText('サンプル');
    expect(pre.tagName).toBe('PRE');
    expect(pre).toHaveAttribute('tabindex', '0');
  });

  it('copyable でコードをクリップボードへ送り、文言が切り替わる', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<CodeHighlight code="abc" copyable />);
    fireEvent.click(screen.getByRole('button', { name: 'コピー' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'コピーしました' })).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith('abc');
  });

  it('tokenize で色分けを差し替えられ、className と属性は外枠へ渡る', () => {
    const { container } = render(
      <CodeHighlight
        code="zz"
        className="mine"
        data-x="1"
        tokenize={(line) => [{ type: 'keyword', text: line }]}
      />,
    );
    expect(container.firstElementChild).toHaveClass('rgu-code-highlight', 'mine');
    expect(container.firstElementChild).toHaveAttribute('data-x', '1');
    expect(container.querySelector('.rgu-code-highlight__token--keyword')?.textContent).toBe('zz');
  });
});
