import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type CodeTokenType = 'keyword' | 'string' | 'number' | 'comment' | 'punctuation' | 'plain';
export type CodeToken = { type: CodeTokenType; text: string };

export type CodeHighlightProps = {
  /** The code text to display. */
  code: string;
  /** Language name. The built-in highlighting supports js/ts/json/python/css/html/shell families; unknown languages are left uncolored (plain). */
  language?: string;
  /** Shows line numbers. */
  lineNumbers?: boolean;
  /** Heading (the top edge of the frame). */
  title?: ReactNode;
  /** Shows a copy button. */
  copyable?: boolean;
  /** Text of the copy button. */
  copyLabel?: string;
  /** Text shown when copying completes. */
  copiedLabel?: string;
  /** Replaces the highlighting. Returns a token sequence per line. */
  tokenize?: (line: string, language: string | undefined) => CodeToken[];
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'>;

const JS_WORDS = [
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break',
  'continue', 'new', 'class', 'extends', 'import', 'export', 'from', 'default', 'async', 'await', 'try', 'catch',
  'finally', 'throw', 'typeof', 'instanceof', 'in', 'of', 'type', 'interface', 'true', 'false', 'null', 'undefined',
];
const PY_WORDS = [
  'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue', 'import', 'from', 'as', 'try',
  'except', 'finally', 'raise', 'with', 'lambda', 'pass', 'yield', 'async', 'await', 'in', 'is', 'not', 'and', 'or',
  'True', 'False', 'None',
];
const SH_WORDS = ['if', 'then', 'else', 'elif', 'fi', 'for', 'while', 'do', 'done', 'case', 'esac', 'function', 'in', 'echo', 'export'];

type Lang = { words: string[]; line?: string; block?: [string, string] };

const LANGS: Record<string, Lang> = {
  js: { words: JS_WORDS, line: '//', block: ['/*', '*/'] },
  ts: { words: JS_WORDS, line: '//', block: ['/*', '*/'] },
  json: { words: ['true', 'false', 'null'] },
  python: { words: PY_WORDS, line: '#' },
  css: { words: ['important'], block: ['/*', '*/'] },
  html: { words: [], block: ['<!--', '-->'] },
  shell: { words: SH_WORDS, line: '#' },
};

const ALIASES: Record<string, string> = {
  javascript: 'js',
  jsx: 'js',
  mjs: 'js',
  typescript: 'ts',
  tsx: 'ts',
  py: 'python',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  htm: 'html',
  xml: 'html',
};

const resolveLang = (language: string | undefined): Lang | undefined => {
  if (!language) return undefined;
  const key = language.toLowerCase();
  return LANGS[ALIASES[key] ?? key];
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Default tokenization that colors one line (a simple version that does not handle spans across multiple lines). */
export function tokenizeLine(line: string, language?: string): CodeToken[] {
  const lang = resolveLang(language);
  if (!lang) return line === '' ? [] : [{ type: 'plain', text: line }];
  const parts: string[] = [];
  if (lang.block) parts.push(`${escapeRe(lang.block[0])}.*?(?:${escapeRe(lang.block[1])}|$)`);
  if (lang.line) parts.push(`${escapeRe(lang.line)}.*$`);
  const commentGroups = parts.length;
  parts.push('"(?:[^"\\\\]|\\\\.)*"?', "'(?:[^'\\\\]|\\\\.)*'?", '`(?:[^`\\\\]|\\\\.)*`?');
  parts.push('\\b\\d+(?:\\.\\d+)?\\b', '[A-Za-z_][A-Za-z0-9_]*', '[{}()[\\];,.:<>=+\\-*/%!&|?]');
  const re = new RegExp(parts.map((p) => `(${p})`).join('|'), 'g');
  const tokens: CodeToken[] = [];
  let last = 0;
  const push = (type: CodeTokenType, text: string) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === type && (type === 'plain' || type === 'punctuation')) prev.text += text;
    else tokens.push({ type, text });
  };
  for (const m of line.matchAll(re)) {
    const idx = m.index ?? 0;
    push('plain', line.slice(last, idx));
    const text = m[0];
    const group = m.findIndex((g, i) => i > 0 && g !== undefined) - 1;
    if (group < commentGroups) push('comment', text);
    else if (group < commentGroups + 3) push('string', text);
    else if (group === commentGroups + 3) push('number', text);
    else if (group === commentGroups + 4) push(lang.words.includes(text) ? 'keyword' : 'plain', text);
    else push('punctuation', text);
    last = idx + text.length;
  }
  push('plain', line.slice(last));
  return tokens;
}

/** A code block with line numbers and highlighting (heavy-border window style). Does not depend on an external lexer. */
export function CodeHighlight({
  code,
  language,
  lineNumbers = false,
  title,
  copyable = false,
  copyLabel = 'コピー',
  copiedLabel = 'コピーしました',
  tokenize,
  className,
  ...rest
}: CodeHighlightProps) {
  const [copied, setCopied] = useState(false);
  const classes = ['rgu-code-highlight', className].filter(Boolean).join(' ');
  const lines = code.split('\n');
  const hasTitle = title !== undefined && title !== null && title !== false && title !== '';
  const showHeader = hasTitle || copyable;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div {...rest} className={classes} data-language={language}>
      {showHeader && (
        <div className="rgu-code-highlight__header">
          {hasTitle && <span className="rgu-code-highlight__title">{title}</span>}
          {copyable && (
            <button type="button" className="rgu-code-highlight__copy" onClick={copy}>
              {copied ? copiedLabel : copyLabel}
            </button>
          )}
        </div>
      )}
      <pre className="rgu-code-highlight__pre" tabIndex={0} aria-label={typeof title === 'string' ? title : undefined}>
        <code className={language ? `language-${language}` : undefined}>
          {lines.map((line, i) => {
            const tokens = tokenize ? tokenize(line, language) : tokenizeLine(line, language);
            return (
              <span key={i} className="rgu-code-highlight__line">
                {lineNumbers && (
                  <span className="rgu-code-highlight__no" aria-hidden="true">
                    {i + 1}
                  </span>
                )}
                <span className="rgu-code-highlight__text">
                  {tokens.map((t, j) =>
                    t.type === 'plain' ? (
                      t.text
                    ) : (
                      <span key={j} className={`rgu-code-highlight__token rgu-code-highlight__token--${t.type}`}>
                        {t.text}
                      </span>
                    ),
                  )}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
