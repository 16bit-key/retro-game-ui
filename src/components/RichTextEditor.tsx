import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ClipboardEvent, FormEvent, KeyboardEvent, ReactNode } from 'react';

export type RichTextTool =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'heading'
  | 'quote'
  | 'bulletList'
  | 'orderedList'
  | 'undo'
  | 'redo';

type ToolSpec = { command: string; arg?: string; block?: string; glyph: string; label: string };

const TOOLS: Record<RichTextTool, ToolSpec> = {
  bold: { command: 'bold', glyph: 'B', label: '太字' },
  italic: { command: 'italic', glyph: 'I', label: '斜体' },
  underline: { command: 'underline', glyph: 'U', label: '下線' },
  strike: { command: 'strikeThrough', glyph: 'S', label: '取り消し線' },
  heading: { command: 'formatBlock', arg: 'h3', block: 'h3', glyph: 'H', label: '見出し' },
  quote: { command: 'formatBlock', arg: 'blockquote', block: 'blockquote', glyph: '“', label: '引用' },
  bulletList: { command: 'insertUnorderedList', glyph: '・', label: '箇条書き' },
  orderedList: { command: 'insertOrderedList', glyph: '1.', label: '番号付き' },
  undo: { command: 'undo', glyph: '↶', label: '元に戻す' },
  redo: { command: 'redo', glyph: '↷', label: 'やり直す' },
};

const DEFAULT_TOOLS: RichTextTool[] = [
  'bold',
  'italic',
  'underline',
  'strike',
  'heading',
  'quote',
  'bulletList',
  'orderedList',
  'undo',
  'redo',
];

export type RichTextEditorProps = {
  label?: ReactNode;
  /** When given, shows the error state and links the message to the editing area. */
  error?: ReactNode;
  /** When given, controlled mode (HTML string). Pass trusted or already-sanitized HTML. */
  value?: string;
  /** Initial value in uncontrolled mode (HTML string). */
  defaultValue?: string;
  /** Called with an HTML string whenever the content changes. Empty string when empty. */
  onValueChange?: (html: string) => void;
  /** Tools to show in the toolbar (in this order). Default is all of them. */
  tools?: RichTextTool[];
  /** Label of the toolbar (for screen readers). */
  toolbarLabel?: string;
  placeholder?: string;
  /** Read-only. The toolbar is disabled too. */
  readOnly?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-describedby'?: string;
};

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';
const normalize = (html: string) => (html === '<br>' ? '' : html);
const isHistory = (spec: ToolSpec) => spec.command === 'undo' || spec.command === 'redo';

const queryState = (spec: ToolSpec): boolean => {
  if (typeof document.queryCommandState !== 'function' || isHistory(spec)) return false;
  try {
    if (spec.block) {
      return document.queryCommandValue('formatBlock').toLowerCase().replace(/[<>]/g, '') === spec.block;
    }
    return document.queryCommandState(spec.command);
  } catch {
    return false;
  }
};

/**
 * Component for editing formatted text. Combines a toolbar (role=toolbar, aria-pressed toggles, arrow-key navigation) and
 * an editing area (role=textbox, aria-multiline) in a single frame. The value is an HTML string. Pasting drops formatting and inserts plain text only.
 */
export function RichTextEditor({
  label,
  error,
  value,
  defaultValue = '',
  onValueChange,
  tools = DEFAULT_TOOLS,
  toolbarLabel = '書式',
  placeholder,
  readOnly = false,
  disabled = false,
  id,
  className,
  'aria-describedby': describedByProp,
}: RichTextEditorProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const labelId = `${fieldId}-label`;
  const errorId = `${fieldId}-error`;
  const editorRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const [active, setActive] = useState<Set<RichTextTool>>(new Set());
  const [stop, setStop] = useState(0);
  const current = value !== undefined ? value : inner;
  const locked = disabled || readOnly;
  const hasLabel = has(label);
  const hasError = has(error);
  const describedBy = [describedByProp, hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes = ['rgu-input', 'rgu-rte', className].filter(Boolean).join(' ');
  const list = tools.filter((t) => t in TOOLS);

  // Reflect only values coming from outside into the editing area (overwriting with input-derived values would make the caret jump).
  useLayoutEffect(() => {
    const el = editorRef.current;
    if (el && normalize(el.innerHTML) !== current) el.innerHTML = current;
  }, [current]);

  const refreshActive = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || !sel.anchorNode || !el.contains(sel.anchorNode)) {
      setActive(new Set());
      return;
    }
    setActive(new Set(list.filter((t) => queryState(TOOLS[t]))));
  };

  const commit = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = normalize(el.innerHTML);
    if (html === current) return;
    if (value === undefined) setInner(html);
    onValueChange?.(html);
  };

  const run = (tool: RichTextTool) => {
    const el = editorRef.current;
    if (!el || locked) return;
    const spec = TOOLS[tool];
    if (document.activeElement !== el) el.focus();
    if (typeof document.execCommand === 'function') {
      // For quote and heading, pressing the same tool again returns to a paragraph.
      const off = spec.block && queryState(spec);
      document.execCommand(spec.command, false, off ? 'p' : spec.arg);
    }
    commit();
    refreshActive();
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (locked) return;
    event.preventDefault();
    const text = event.clipboardData.getData('text/plain');
    if (text && typeof document.execCommand === 'function') document.execCommand('insertText', false, text);
    commit();
  };

  const handleToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (list.length === 0) return;
    const at = Math.min(stop, list.length - 1);
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (at + 1) % list.length;
        break;
      case 'ArrowLeft':
        next = (at - 1 + list.length) % list.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = list.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setStop(next);
    toolbarRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  };

  return (
    <div className={classes}>
      {hasLabel && (
        <span id={labelId} className="rgu-input__label" onClick={() => editorRef.current?.focus()}>
          {label}
        </span>
      )}
      <div className="rgu-rte__box" aria-invalid={hasError ? true : undefined} data-disabled={disabled ? '' : undefined}>
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label={toolbarLabel}
          aria-orientation="horizontal"
          className="rgu-rte__toolbar"
          onKeyDown={handleToolbarKeyDown}
        >
          {list.map((tool, index) => (
            <button
              key={tool}
              type="button"
              className="rgu-rte__tool"
              aria-label={TOOLS[tool].label}
              aria-pressed={isHistory(TOOLS[tool]) ? undefined : active.has(tool)}
              tabIndex={index === Math.min(stop, list.length - 1) ? 0 : -1}
              disabled={locked}
              onMouseDown={(event) => event.preventDefault()}
              onFocus={() => setStop(index)}
              onClick={() => run(tool)}
            >
              {TOOLS[tool].glyph}
            </button>
          ))}
        </div>
        <div
          ref={editorRef}
          id={fieldId}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={hasLabel ? labelId : undefined}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={describedBy}
          aria-disabled={disabled ? true : undefined}
          aria-readonly={readOnly ? true : undefined}
          aria-placeholder={placeholder}
          data-placeholder={placeholder}
          contentEditable={!locked}
          suppressContentEditableWarning
          tabIndex={disabled ? undefined : 0}
          className="rgu-rte__editor"
          onInput={(event: FormEvent<HTMLDivElement>) => {
            event.stopPropagation();
            commit();
            refreshActive();
          }}
          onKeyUp={refreshActive}
          onMouseUp={refreshActive}
          onPaste={handlePaste}
        />
      </div>
      {hasError && (
        <p id={errorId} className="rgu-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
