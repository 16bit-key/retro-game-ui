import type { HTMLAttributes, ReactNode } from 'react';

export type MarkdownProps = {
  /** The Markdown string to render. */
  children?: string;
  /** Open external links (http/https) in a new tab. Default true. */
  externalLinksInNewTab?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/* ───── Block structure ───── */

type Align = 'left' | 'center' | 'right' | undefined;
type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; lang: string; text: string }
  | { type: 'quote'; blocks: Block[] }
  | { type: 'list'; ordered: boolean; start: number; items: Block[][] }
  | { type: 'hr' }
  | { type: 'table'; head: string[]; align: Align[]; rows: string[][] };

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)/;
const HEADING = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const LIST_ITEM = /^( *)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const TABLE_SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

function isTableStart(line: string, next: string | undefined): boolean {
  return line.includes('|') && next !== undefined && next.includes('-') && TABLE_SEP.test(next);
}

function startsBlock(line: string, next: string | undefined): boolean {
  return (
    FENCE.test(line) ||
    HEADING.test(line) ||
    HR.test(line) ||
    /^ {0,3}>/.test(line) ||
    LIST_ITEM.test(line) ||
    isTableStart(line, next)
  );
}

function indentOf(line: string): number {
  return line.length - line.trimStart().length;
}

function parseList(lines: string[], from: number): { block: Block; next: number } {
  let i = from;
  const first = LIST_ITEM.exec(lines[i]!)!;
  const baseIndent = first[1]!.length;
  const ordered = /\d/.test(first[2]!);
  const start = ordered ? parseInt(first[2]!, 10) : 1;
  const items: Block[][] = [];
  const sameList = (line: string | undefined) => {
    const m = LIST_ITEM.exec(line ?? '');
    return m !== null && m[1]!.length === baseIndent && /\d/.test(m[2]!) === ordered ? m : null;
  };
  for (let m = sameList(lines[i]); m; m = sameList(lines[i])) {
    const content: string[] = [m[3]!];
    i++;
    while (i < lines.length) {
      const cur = lines[i]!;
      if (cur.trim() === '') {
        const after = lines[i + 1];
        if (after !== undefined && after.trim() !== '' && indentOf(after) > baseIndent) {
          content.push('');
          i++;
          continue;
        }
        break;
      }
      const indent = indentOf(cur);
      if (indent > baseIndent) {
        content.push(cur.slice(Math.min(indent, baseIndent + 2)));
        i++;
      } else if (indent === baseIndent && LIST_ITEM.test(cur)) {
        break;
      } else if (!startsBlock(cur, lines[i + 1])) {
        content.push(cur.trimStart()); // lazy continuation line
        i++;
      } else {
        break;
      }
    }
    items.push(parseBlocks(content));
    // Skip blank lines between items when the same list continues
    if (lines[i]?.trim() === '' && sameList(lines[i + 1])) i++;
  }
  return { block: { type: 'list', ordered, start, items }, next: i };
}

function parseBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (line.trim() === '') {
      i++;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1]!;
      const close = new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`);
      const body: string[] = [];
      i++;
      while (i < lines.length && !close.test(lines[i]!)) {
        body.push(lines[i]!);
        i++;
      }
      i++; // closing fence (or end of input if absent)
      blocks.push({ type: 'code', lang: fence[2] ?? '', text: body.join('\n') });
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1]!.length, text: heading[2]! });
      i++;
      continue;
    }
    if (HR.test(line)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }
    if (/^ {0,3}>/.test(line)) {
      const inner: string[] = [];
      while (i < lines.length && /^ {0,3}>/.test(lines[i]!)) {
        inner.push(lines[i]!.replace(/^ {0,3}> ?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', blocks: parseBlocks(inner) });
      continue;
    }
    if (LIST_ITEM.test(line)) {
      const { block, next } = parseList(lines, i);
      blocks.push(block);
      i = next;
      continue;
    }
    if (isTableStart(line, lines[i + 1])) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]!).map<Align>((c) =>
        c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : undefined,
      );
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.trim() !== '' && lines[i]!.includes('|')) {
        rows.push(splitRow(lines[i]!));
        i++;
      }
      blocks.push({ type: 'table', head, align, rows });
      continue;
    }
    const para: string[] = [line];
    i++;
    while (i < lines.length && lines[i]!.trim() !== '' && !startsBlock(lines[i]!, lines[i + 1])) {
      para.push(lines[i]!);
      i++;
    }
    blocks.push({ type: 'paragraph', text: para.join('\n') });
  }
  return blocks;
}

/* ───── Inline ───── */

/** Allowed link targets: http/https/mailto, plus relative and anchor links. Anything else (javascript:, etc.) is disabled. */
function safeUrl(url: string): string | null {
  // Browsers interpret the scheme while ignoring control characters and whitespace at the start or middle of a URL, so strip them before checking
  // eslint-disable-next-line no-control-regex -- the purpose is to strip control characters
  const u = url.replace(/[\u0000- \u007f-\u009f]/g, '');
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null;
  return u;
}

// 1 code / 2 code body / 3 link & image text / 4 link target / 5 autolink / 6-7 emphasis / 8 strikethrough / 9-10 italic / 11-12 escape / 13 line break
const INLINE =
  /(`+)([\s\S]+?)\1|!?\[((?:[^[\]\\]|\\.)*)\]\(\s*([^\s)]*)(?:\s+"[^"]*")?\s*\)|<(https?:\/\/[^\s>]+)>|(\*\*|(?<![A-Za-z0-9])__)(?=\S)([\s\S]*?\S)\6(?!(?<=__)[A-Za-z0-9])|~~(?=\S)([\s\S]*?\S)~~|(\*|(?<![A-Za-z0-9_])_)(?=\S)([\s\S]*?\S)\9(?!(?<=_)[A-Za-z0-9_])|\\([\\`*_{}[\]()#+\-.!|~>])|(\n)/g;

function renderInline(text: string, newTab: boolean, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  const link = (href: string, label: ReactNode, k: string) => {
    const safe = safeUrl(href);
    if (safe === null) return label;
    const external = /^https?:/i.test(safe);
    return (
      <a
        key={k}
        className="rgu-markdown__link"
        href={safe}
        {...(external && newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {label}
      </a>
    );
  };
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    last = at + m[0].length;
    const k = `${keyPrefix}${n++}`;
    if (m[1] !== undefined) {
      out.push(
        <code key={k} className="rgu-markdown__inline-code">
          {m[2]!.replace(/^ (.*) $/, '$1')}
        </code>,
      );
    } else if (m[4] !== undefined) {
      // Do not load images; show only the alt text
      out.push(m[0].startsWith('!') ? m[3]! : link(m[4], renderInline(m[3]!, newTab, `${k}-`), k));
    } else if (m[5] !== undefined) {
      out.push(link(m[5], m[5], k));
    } else if (m[6] !== undefined) {
      out.push(<strong key={k}>{renderInline(m[7]!, newTab, `${k}-`)}</strong>);
    } else if (m[8] !== undefined) {
      out.push(<del key={k}>{renderInline(m[8], newTab, `${k}-`)}</del>);
    } else if (m[9] !== undefined) {
      out.push(<em key={k}>{renderInline(m[10]!, newTab, `${k}-`)}</em>);
    } else if (m[11] !== undefined) {
      out.push(m[11]);
    } else {
      out.push(<br key={k} />);
    }
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/* ───── Rendering ───── */

function renderBlocks(blocks: Block[], newTab: boolean, keyPrefix = 'b'): ReactNode[] {
  return blocks.map((b, idx) => {
    const key = `${keyPrefix}${idx}`;
    switch (b.type) {
      case 'heading': {
        const Tag = `h${b.level}` as 'h1';
        return (
          <Tag key={key} className={`rgu-markdown__heading rgu-markdown__h${b.level}`}>
            {renderInline(b.text, newTab)}
          </Tag>
        );
      }
      case 'paragraph':
        return (
          <p key={key} className="rgu-markdown__p">
            {renderInline(b.text, newTab)}
          </p>
        );
      case 'code':
        return (
          <pre key={key} className="rgu-markdown__pre" tabIndex={0}>
            <code className="rgu-markdown__code" data-lang={b.lang || undefined}>
              {b.text}
            </code>
          </pre>
        );
      case 'quote':
        return (
          <blockquote key={key} className="rgu-markdown__quote">
            {renderBlocks(b.blocks, newTab, `${key}-`)}
          </blockquote>
        );
      case 'hr':
        return <hr key={key} className="rgu-markdown__hr" />;
      case 'list': {
        const Tag = b.ordered ? 'ol' : 'ul';
        return (
          <Tag
            key={key}
            className="rgu-markdown__list"
            {...(b.ordered && b.start !== 1 ? { start: b.start } : {})}
          >
            {b.items.map((item, j) => (
              <li key={`${key}-${j}`} className="rgu-markdown__item">
                {renderBlocks(item, newTab, `${key}-${j}-`)}
              </li>
            ))}
          </Tag>
        );
      }
      case 'table':
        return (
          <div key={key} className="rgu-markdown__table-wrap" tabIndex={0}>
            <table className="rgu-markdown__table">
              <thead>
                <tr>
                  {b.head.map((c, j) => (
                    <th key={j} style={b.align[j] ? { textAlign: b.align[j] } : undefined}>
                      {renderInline(c, newTab)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, r) => (
                  <tr key={r}>
                    {b.head.map((_, j) => (
                      <td key={j} style={b.align[j] ? { textAlign: b.align[j] } : undefined}>
                        {renderInline(row[j] ?? '', newTab)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}

/**
 * Renders a Markdown string as window-style text (built-in parser, independent of any rendering library).
 * Supported: headings, paragraphs, emphasis, strikethrough, inline code, code blocks, links, lists (nesting allowed), blockquotes, horizontal rules, tables.
 * Raw HTML is not interpreted and is shown as text, and images are not loaded. Link targets other than http/https/mailto are disabled.
 *
 * Limitations:
 * - Link targets cannot contain parentheses or whitespace (`[x](https://example.com/A_(b))` is cut off before the parenthesis).
 * - The title of a titled link `[a](url "title")` is dropped, and only the display text is used.
 * - Emphasis with `_` and `__` does not apply inside words (`snake_case_name` and `x__y__z` are shown as is). `*` and `**` do apply inside words.
 */
export function Markdown({ children = '', externalLinksInNewTab = true, className, ...rest }: MarkdownProps) {
  const classes = ['rgu-markdown', className].filter(Boolean).join(' ');
  const blocks = parseBlocks(children.replace(/\r\n?/g, '\n').split('\n'));
  return (
    <div {...rest} className={classes}>
      {renderBlocks(blocks, externalLinksInNewTab)}
    </div>
  );
}
