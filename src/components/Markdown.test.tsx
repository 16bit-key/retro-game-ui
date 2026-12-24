import { render, screen } from '@testing-library/react';
import { Markdown } from './Markdown';

describe('Markdown', () => {
  it('div.rgu-markdown に描画し、className・属性を渡せる', () => {
    const { container } = render(
      <Markdown className="mine" aria-label="要約">
        本文
      </Markdown>,
    );
    const root = container.firstElementChild!;
    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('rgu-markdown', 'mine');
    expect(root).toHaveAttribute('aria-label', '要約');
    expect(screen.getByText('本文').tagName).toBe('P');
  });

  it('空・未指定でも落ちず中身が空になる', () => {
    const { container } = render(<Markdown />);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it('見出しを h1〜h6 として描画する', () => {
    render(<Markdown>{'# あ\n\n### い\n\n###### う'}</Markdown>);
    expect(screen.getByRole('heading', { level: 1, name: 'あ' })).toHaveClass('rgu-markdown__h1');
    expect(screen.getByRole('heading', { level: 3, name: 'い' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 6, name: 'う' })).toBeInTheDocument();
  });

  it('段落を空行で分け、行末の改行は br になる', () => {
    const { container } = render(<Markdown>{'一行目\n二行目\n\n次の段落'}</Markdown>);
    expect(container.querySelectorAll('p')).toHaveLength(2);
    expect(container.querySelector('p br')).not.toBeNull();
  });

  it('強調・斜体・取り消し線・インラインコード', () => {
    const { container } = render(<Markdown>{'**太** と *斜* と ~~消~~ と `code`'}</Markdown>);
    expect(container.querySelector('strong')).toHaveTextContent('太');
    expect(container.querySelector('em')).toHaveTextContent('斜');
    expect(container.querySelector('del')).toHaveTextContent('消');
    expect(container.querySelector('code.rgu-markdown__inline-code')).toHaveTextContent('code');
  });

  it('インラインコードの中は記法を解釈しない', () => {
    const { container } = render(<Markdown>{'`**そのまま**`'}</Markdown>);
    expect(container.querySelector('strong')).toBeNull();
    expect(container.querySelector('code')).toHaveTextContent('**そのまま**');
  });

  it('コード塊は中身をそのまま pre に入れ、言語名を data-lang に持つ', () => {
    const { container } = render(<Markdown>{'```ts\nconst a = **1**;\n  indented\n```'}</Markdown>);
    const code = container.querySelector('pre code')!;
    expect(code.textContent).toBe('const a = **1**;\n  indented');
    expect(code).toHaveAttribute('data-lang', 'ts');
    expect(container.querySelector('pre')).toHaveAttribute('tabindex', '0');
  });

  it('閉じ柵が無いコード塊は末尾まで', () => {
    const { container } = render(<Markdown>{'```\nabc\ndef'}</Markdown>);
    expect(container.querySelector('pre code')?.textContent).toBe('abc\ndef');
  });

  it('箇条書きと番号付きリスト（開始番号つき）', () => {
    const { container } = render(<Markdown>{'- あ\n- い\n\n3. う\n4. え'}</Markdown>);
    const ul = container.querySelector('ul')!;
    expect(ul.querySelectorAll(':scope > li')).toHaveLength(2);
    const ol = container.querySelector('ol')!;
    expect(ol).toHaveAttribute('start', '3');
    expect(ol.querySelectorAll(':scope > li')).toHaveLength(2);
  });

  it('リストの入れ子', () => {
    const { container } = render(<Markdown>{'- 親\n  - 子1\n  - 子2\n- 次'}</Markdown>);
    const top = container.querySelector('ul')!;
    expect(top.querySelectorAll(':scope > li')).toHaveLength(2);
    expect(top.querySelectorAll('ul > li > ul > li')).toHaveLength(2);
  });

  it('引用は入れ子のブロックも解釈する', () => {
    const { container } = render(<Markdown>{'> # 題\n> 本文 **強**'}</Markdown>);
    const quote = container.querySelector('blockquote')!;
    expect(quote.querySelector('h1')).toHaveTextContent('題');
    expect(quote.querySelector('strong')).toHaveTextContent('強');
  });

  it('区切り線', () => {
    const { container } = render(<Markdown>{'上\n\n---\n\n下'}</Markdown>);
    expect(container.querySelector('hr.rgu-markdown__hr')).not.toBeNull();
  });

  it('表（見出し・本文・寄せ指定・不足セルの補完）', () => {
    render(<Markdown>{'| 名前 | 数 |\n|:--|--:|\n| りんご | 3 |\n| みかん |'}</Markdown>);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['名前', '数']);
    const cells = screen.getAllByRole('cell');
    expect(cells).toHaveLength(4);
    expect(cells[1]).toHaveStyle({ textAlign: 'right' });
    expect(cells[0]).toHaveStyle({ textAlign: 'left' });
  });

  it('リンクは http/https を新しいタブで開き、オプションで解除できる', () => {
    const { rerender } = render(<Markdown>{'[外部](https://example.com/a)'}</Markdown>);
    const a = screen.getByRole('link', { name: '外部' });
    expect(a).toHaveAttribute('href', 'https://example.com/a');
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    rerender(<Markdown externalLinksInNewTab={false}>{'[外部](https://example.com/a)'}</Markdown>);
    expect(screen.getByRole('link', { name: '外部' })).not.toHaveAttribute('target');
  });

  it('相対リンクは同じタブ、自動リンク <url> も扱う', () => {
    render(<Markdown>{'[中](#sec) と <https://example.com>'}</Markdown>);
    expect(screen.getByRole('link', { name: '中' })).not.toHaveAttribute('target');
    expect(screen.getByRole('link', { name: 'https://example.com' })).toHaveAttribute('href', 'https://example.com');
  });

  it('javascript: などの危険なリンク先は無効にして文字だけ残す', () => {
    render(<Markdown>{'[押す](javascript:alert(1)) と [別](data:text/html;base64,AAAA)'}</Markdown>);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText(/押す/)).toBeInTheDocument();
  });

  it('先頭に制御文字を付けた javascript: や大文字の JAVASCRIPT: も無効にする', () => {
    const { container } = render(
      <Markdown>
        {['[a](\u0001javascript:alert(1))', '[b](\u001fjavascript:alert(2))', '[c](\u0000 javascript:alert(3))', '[d](JAVASCRIPT:alert(4))', '[e](\u0001DaTa:text/html;base64,AAAA)'].join('\n\n')}
      </Markdown>,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelector('[href]')).toBeNull();
  });

  it('タブや改行で分割したスキームもリンクにならない', () => {
    const { container } = render(
      <Markdown>{['[a](java\tscript:alert(1))', '[b](java\nscript:alert(2))', '[c](\tjavascript:alert(3))'].join('\n\n')}</Markdown>,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelector('[href]')).toBeNull();
  });

  it('制御文字を含む正当なリンクは除去後の文字列を href に使う', () => {
    render(<Markdown>{'[ok](\u0001https://example.com/a)'}</Markdown>);
    expect(screen.getByRole('link', { name: 'ok' })).toHaveAttribute('href', 'https://example.com/a');
  });

  it('単語内の _ は強調にならない（snake_case_name_x はそのまま表示）', () => {
    const { container } = render(<Markdown>{'snake_case_name_x と foo_bar_'}</Markdown>);
    expect(container.querySelector('em')).toBeNull();
    expect(container).toHaveTextContent('snake_case_name_x と foo_bar_');
  });

  it('単語内の __ は強調にならない（x__y__z はそのまま表示）', () => {
    const { container } = render(<Markdown>{'x__y__z と __y__z'}</Markdown>);
    expect(container.querySelector('strong')).toBeNull();
    expect(container).toHaveTextContent('x__y__z と __y__z');
  });

  it('__ は単語の境界では効き、** は単語内でも効く', () => {
    const { container } = render(<Markdown>{'これは __強調__ です\n\na**b**c'}</Markdown>);
    const strongs = [...container.querySelectorAll('strong')].map((e) => e.textContent);
    expect(strongs).toEqual(['強調', 'b']);
  });

  it('_斜体_ と文中の _強調_ は従来どおり効き、* は単語内でも効く', () => {
    const { container } = render(<Markdown>{'_斜体_\n\nこれは _強調_ です\n\na*b*c'}</Markdown>);
    const ems = [...container.querySelectorAll('em')].map((e) => e.textContent);
    expect(ems).toEqual(['斜体', '強調', 'b']);
  });

  it('生の HTML は解釈せず文字として表示する', () => {
    const { container } = render(<Markdown>{'<script>alert(1)</script> <b>x</b>'}</Markdown>);
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
    expect(container.textContent).toContain('<script>alert(1)</script>');
  });

  it('画像は読み込まず代替文字だけを出す', () => {
    const { container } = render(<Markdown>{'![図の説明](https://example.com/a.png)'}</Markdown>);
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('図の説明');
  });

  it('バックスラッシュで記号をエスケープできる', () => {
    const { container } = render(<Markdown>{'\\*星\\* と \\# 記号'}</Markdown>);
    expect(container.querySelector('em')).toBeNull();
    expect(container).toHaveTextContent('*星* と # 記号');
  });

  it('CRLF の改行も扱う', () => {
    const { container } = render(<Markdown>{'# 題\r\n\r\n本文'}</Markdown>);
    expect(container.querySelector('h1')).toHaveTextContent('題');
    expect(container.querySelector('p')).toHaveTextContent('本文');
  });
});
