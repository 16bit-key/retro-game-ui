import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type TreemapTone = 'normal' | 'success' | 'warning' | 'danger';

export type TreemapNode = {
  id: string;
  label: ReactNode;
  /** Size of the leaf. Leaves that are 0 or less or non-numeric are not drawn. Ignored on a node with children, whose children's total is used. */
  value?: number;
  children?: TreemapNode[];
  tone?: TreemapTone;
  disabled?: boolean;
};

export type TreemapProps = {
  nodes: TreemapNode[];
  /** Aspect ratio of the whole (width / height). Default 2. */
  aspectRatio?: number;
  /** Controlled mode: id of the selected leaf. null means none selected. */
  value?: string | null;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string | null;
  /** Called when a leaf is chosen (choosing the same leaf again clears it, giving null). When set, leaves become pressable buttons. */
  onValueChange?: (id: string | null) => void;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

type Rect = { x: number; y: number; w: number; h: number };
type Item = { node: TreemapNode; total: number };
type Placed = Item & { rect: Rect };

function sumOf(node: TreemapNode): number {
  if (node.children && node.children.length > 0) {
    return node.children.reduce((acc, c) => acc + sumOf(c), 0);
  }
  return Number.isFinite(node.value) && (node.value as number) > 0 ? (node.value as number) : 0;
}

/** Order of the siblings to draw (excluding zero area, descending by total). Shared by layout and leaf traversal so visual order and DOM order match. */
function orderSiblings(nodes: TreemapNode[]): Item[] {
  return nodes
    .map((node) => ({ node, total: sumOf(node) }))
    .filter((i) => i.total > 0)
    .sort((a, b) => b.total - a.total);
}

/** Layout that approaches squares (squarify). The returned rects use fractional coordinates from 0 to 100. ratio is the aspect ratio of the whole (width / height). */
function layout(nodes: TreemapNode[], ratio: number): Placed[] {
  const items = orderSiblings(nodes);
  const sum = items.reduce((acc, i) => acc + i.total, 0);
  if (sum <= 0) return [];
  // Compute areas in a region of height 1 and width ratio
  let rect: Rect = { x: 0, y: 0, w: ratio, h: 1 };
  const area = (i: Item) => (i.total / sum) * ratio;
  const out: Placed[] = [];
  let row: Item[] = [];

  const worst = (r: Item[], side: number) => {
    const s = r.reduce((acc, i) => acc + area(i), 0);
    const areas = r.map(area);
    const max = Math.max(...areas);
    const min = Math.min(...areas);
    return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min));
  };

  const flush = () => {
    if (row.length === 0) return;
    const s = row.reduce((acc, i) => acc + area(i), 0);
    if (rect.w >= rect.h) {
      // Make a vertical column at the left edge
      const colW = s / rect.h;
      let y = rect.y;
      for (const i of row) {
        const h = area(i) / colW;
        out.push({ ...i, rect: { x: rect.x, y, w: colW, h } });
        y += h;
      }
      rect = { x: rect.x + colW, y: rect.y, w: rect.w - colW, h: rect.h };
    } else {
      // Make a horizontal row at the top edge
      const rowH = s / rect.w;
      let x = rect.x;
      for (const i of row) {
        const w = area(i) / rowH;
        out.push({ ...i, rect: { x, y: rect.y, w, h: rowH } });
        x += w;
      }
      rect = { x: rect.x, y: rect.y + rowH, w: rect.w, h: rect.h - rowH };
    }
    row = [];
  };

  for (const item of items) {
    const side = Math.min(rect.w, rect.h);
    if (row.length > 0 && worst([...row, item], side) > worst(row, side)) flush();
    row.push(item);
  }
  flush();

  return out.map((p) => ({
    ...p,
    rect: {
      x: (p.rect.x / ratio) * 100,
      y: p.rect.y * 100,
      w: (p.rect.w / ratio) * 100,
      h: p.rect.h * 100,
    },
  }));
}

function collectLeaves(nodes: TreemapNode[], out: TreemapNode[] = []): TreemapNode[] {
  for (const { node } of orderSiblings(nodes)) {
    if (node.children && node.children.length > 0) collectLeaves(node.children, out);
    else out.push(node);
  }
  return out;
}

/**
 * A treemap that represents hierarchical data by area. Passing onValueChange or value turns leaves into selectable buttons.
 *
 * - Siblings are drawn in descending order of total, and the movement order of arrow keys, Home, and End also follows this visual order (DOM order).
 * - The color tone is determined only by an explicit tone (including inheritance from the parent); unspecified is normal.
 * - Limitation: a nested node's inner area shrinks by the label row, but the inner layout is
 *   computed from the aspect ratio of the whole node, so the area ratios inside a node deviate slightly from the value ratios (an approximate area representation).
 */
export function Treemap({
  nodes,
  aspectRatio = 2,
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  className,
  style,
  ...rest
}: TreemapProps) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = controlled ? value : inner;
  const interactive = onValueChange !== undefined || controlled;
  const rootRef = useRef<HTMLDivElement>(null);
  const ratio = Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 2;

  const leaves = collectLeaves(nodes);
  const enabledIds = leaves.filter((l) => !disabled && !l.disabled).map((l) => l.id);
  const tabbable = selected !== null && enabledIds.includes(selected) ? selected : enabledIds[0];

  const choose = (id: string) => {
    const next = selected === id ? null : id;
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || enabledIds.length === 0) return;
    const current = enabledIds.indexOf((e.target as HTMLElement).dataset.nodeId ?? '');
    if (current < 0) return;
    let next: number;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (current + 1) % enabledIds.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (current - 1 + enabledIds.length) % enabledIds.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = enabledIds.length - 1;
    else return;
    e.preventDefault();
    const buttons = rootRef.current?.querySelectorAll<HTMLElement>('[data-node-id]');
    buttons?.forEach((el) => {
      if (el.dataset.nodeId === enabledIds[next]) el.focus();
    });
  };

  const renderTiles = (list: TreemapNode[], r: number, parentTone?: TreemapTone): ReactNode =>
    layout(list, r).map(({ node, total, rect }) => {
      // The color tone carries meaning, so it is not assigned automatically; it is decided only by an explicit tone (or inheritance from the parent)
      const tone = node.tone ?? parentTone ?? 'normal';
      const pos = {
        left: rect.x + '%',
        top: rect.y + '%',
        width: rect.w + '%',
        height: rect.h + '%',
      };
      if (node.children && node.children.length > 0) {
        return (
          <div
            key={node.id}
            role={interactive ? 'group' : 'listitem'}
            aria-label={interactive ? (typeof node.label === 'string' ? node.label : node.id) : undefined}
            className={'rgu-treemap__group rgu-treemap__group--' + tone}
            style={pos}
          >
            <span className="rgu-treemap__group-label">{node.label}</span>
            <div className="rgu-treemap__group-body" role={interactive ? undefined : 'list'}>
              {renderTiles(node.children, (r * rect.w) / rect.h, tone)}
            </div>
          </div>
        );
      }
      const isDisabled = disabled || !!node.disabled;
      const isSelected = selected === node.id;
      const classes = [
        'rgu-treemap__tile',
        'rgu-treemap__tile--' + tone,
        isSelected && 'rgu-treemap__tile--selected',
        isDisabled && 'rgu-treemap__tile--disabled',
      ]
        .filter(Boolean)
        .join(' ');
      const content = (
        <>
          <span className="rgu-treemap__tile-label">{node.label}</span>
          <span className="rgu-treemap__tile-value">{total}</span>
        </>
      );
      if (!interactive) {
        return (
          <div key={node.id} role="listitem" className={classes} style={pos}>
            {content}
          </div>
        );
      }
      return (
        <button
          key={node.id}
          type="button"
          data-node-id={node.id}
          aria-pressed={isSelected}
          disabled={isDisabled}
          tabIndex={node.id === tabbable ? 0 : -1}
          className={classes}
          style={pos}
          onClick={() => choose(node.id)}
        >
          {content}
        </button>
      );
    });

  const classes = ['rgu-treemap', disabled && 'rgu-treemap--disabled', className].filter(Boolean).join(' ');
  return (
    <div
      role={interactive ? 'group' : 'list'}
      {...rest}
      ref={rootRef}
      aria-disabled={disabled || undefined}
      className={classes}
      style={{ ...style, aspectRatio: String(ratio) }}
      onKeyDown={onKeyDown}
    >
      {renderTiles(nodes, ratio)}
    </div>
  );
}
