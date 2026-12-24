import { fireEvent, render, screen } from '@testing-library/react';
import { RichTextEditor } from './RichTextEditor';

const editorOf = () => screen.getByRole('textbox');

// jsdom has no execCommand, so provide a stand-in that rewrites the editing area directly.
let exec: ReturnType<typeof vi.fn>;
beforeEach(() => {
  exec = vi.fn((command: string, _ui: boolean, arg?: string) => {
    const el = editorOf();
    if (command === 'bold') el.innerHTML = `<b>${el.textContent}</b>`;
    if (command === 'insertText') el.textContent = `${el.textContent}${arg}`;
    return true;
  });
  Object.defineProperty(document, 'execCommand', { configurable: true, writable: true, value: exec });
});
afterEach(() => {
  Reflect.deleteProperty(document, 'execCommand');
});

describe('RichTextEditor', () => {
  it('道具列と編集領域を描画し、ラベルで編集領域に名前を付ける', () => {
    const { container } = render(<RichTextEditor label="にっき" />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-rte');
    expect(screen.getByRole('toolbar', { name: '書式' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(10);
    expect(screen.getByRole('textbox', { name: 'にっき' })).toHaveAttribute('aria-multiline', 'true');
    expect(editorOf()).toHaveAttribute('contenteditable', 'true');
  });

  it('defaultValue を表示する（非制御）', () => {
    render(<RichTextEditor defaultValue="<p>あ<b>い</b></p>" aria-describedby="x" />);
    expect(editorOf().innerHTML).toBe('<p>あ<b>い</b></p>');
  });

  it('道具を押すと書式コマンドを実行し、変更を HTML で通知する', () => {
    const onValueChange = vi.fn();
    render(<RichTextEditor defaultValue="あ" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: '太字' }));
    expect(exec).toHaveBeenCalledWith('bold', false, undefined);
    expect(onValueChange).toHaveBeenCalledWith('<b>あ</b>');
    expect(editorOf().innerHTML).toBe('<b>あ</b>');
  });

  it('入力で onValueChange が呼ばれ、空になると空文字を返す', () => {
    const onValueChange = vi.fn();
    render(<RichTextEditor onValueChange={onValueChange} />);
    editorOf().innerHTML = 'こん';
    fireEvent.input(editorOf());
    expect(onValueChange).toHaveBeenLastCalledWith('こん');
    editorOf().innerHTML = '<br>';
    fireEvent.input(editorOf());
    expect(onValueChange).toHaveBeenLastCalledWith('');
  });

  it('制御モードでは value が編集領域へ反映され、利用側が更新しない限り内部状態を持たない', () => {
    const { rerender } = render(<RichTextEditor value="<p>a</p>" />);
    expect(editorOf().innerHTML).toBe('<p>a</p>');
    editorOf().innerHTML = '<p>ab</p>';
    fireEvent.input(editorOf());
    rerender(<RichTextEditor value="<p>zz</p>" />);
    expect(editorOf().innerHTML).toBe('<p>zz</p>');
  });

  it('貼り付けは書式を捨てて文字だけを挿入する', () => {
    const onValueChange = vi.fn();
    render(<RichTextEditor defaultValue="あ" onValueChange={onValueChange} />);
    fireEvent.paste(editorOf(), {
      clipboardData: { getData: (type: string) => (type === 'text/plain' ? 'い' : '<b>い</b>') },
    });
    expect(exec).toHaveBeenCalledWith('insertText', false, 'い');
    expect(onValueChange).toHaveBeenCalledWith('あい');
  });

  it('tools で道具を絞り、並びも従う。元に戻す・やり直すは aria-pressed を持たない', () => {
    render(<RichTextEditor tools={['undo', 'italic']} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['元に戻す', '斜体']);
    expect(buttons[0]).not.toHaveAttribute('aria-pressed');
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'false');
  });

  it('道具列は Tab で入れるのが 1 つだけで、矢印キーとホーム・エンドで移動する（端はループ）', () => {
    render(<RichTextEditor tools={['bold', 'italic', 'underline']} />);
    const [a, b, c] = screen.getAllByRole('button');
    expect([a, b, c].map((x) => x!.tabIndex)).toEqual([0, -1, -1]);
    a!.focus();
    fireEvent.keyDown(a!, { key: 'ArrowRight' });
    expect(b).toHaveFocus();
    expect([a, b, c].map((x) => x!.tabIndex)).toEqual([-1, 0, -1]);
    fireEvent.keyDown(b!, { key: 'End' });
    expect(c).toHaveFocus();
    fireEvent.keyDown(c!, { key: 'ArrowRight' });
    expect(a).toHaveFocus();
    fireEvent.keyDown(a!, { key: 'ArrowLeft' });
    expect(c).toHaveFocus();
    fireEvent.keyDown(c!, { key: 'Home' });
    expect(a).toHaveFocus();
  });

  it('error があると aria-invalid と aria-describedby でメッセージに結ぶ', () => {
    render(<RichTextEditor label="にっき" error="必須です" aria-describedby="hint" />);
    const message = screen.getByText('必須です');
    expect(message).toHaveClass('rgu-input__error');
    expect(editorOf()).toHaveAttribute('aria-invalid', 'true');
    expect((editorOf().getAttribute('aria-describedby') ?? '').split(' ')).toEqual(['hint', message.id]);
  });

  it('disabled では編集も道具も使えない', () => {
    const onValueChange = vi.fn();
    render(<RichTextEditor disabled defaultValue="あ" onValueChange={onValueChange} />);
    expect(editorOf()).toHaveAttribute('contenteditable', 'false');
    expect(editorOf()).toHaveAttribute('aria-disabled', 'true');
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '太字' }));
    expect(exec).not.toHaveBeenCalled();
  });

  it('readOnly では編集と道具を止め、aria-readonly を示す', () => {
    render(<RichTextEditor readOnly defaultValue="あ" />);
    expect(editorOf()).toHaveAttribute('contenteditable', 'false');
    expect(editorOf()).toHaveAttribute('aria-readonly', 'true');
    expect(editorOf()).not.toHaveAttribute('aria-disabled');
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
  });

  it('placeholder を data 属性と aria-placeholder で持つ', () => {
    render(<RichTextEditor placeholder="かいてね" />);
    expect(editorOf()).toHaveAttribute('data-placeholder', 'かいてね');
    expect(editorOf()).toHaveAttribute('aria-placeholder', 'かいてね');
  });
});
