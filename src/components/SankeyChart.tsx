import { useId, useState } from 'react';
import type { KeyboardEvent, SVGAttributes } from 'react';

export type SankeyNode = {
  id: string;
  /** Display name. If omitted, the id. */
  label?: string;
};

export type SankeyLinkTone = 'normal' | 'success' | 'warning' | 'danger';

export type SankeyLink = {
  source: string;
  target: string;
  /** Flow amount. Values of 0 or less or non-finite, links to unknown nodes, and self-links are not drawn. */
  value: number;
  tone?: SankeyLinkTone;
};

export type SankeyChartProps = {
  nodes: SankeyNode[];
  links: SankeyLink[];
  /** Width of the drawing area (viewBox units). Default 480. */
  width?: number;
  /** Height of the drawing area (viewBox units). Default 240. */
  height?: number;
  /** Width of a node. Default 12. */
  nodeWidth?: number;
  /** Gap between nodes in the same column. Default 12. */
  nodePadding?: number;
  /** Id of the selected node (controlled). null means no selection. */
  selected?: string | null;
  /** Initial selection (uncontrolled). */
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** Does not accept selection (focus is also removed). */
  disabled?: boolean;
  /** Accessible name of the whole figure. */
  'aria-label'?: string;
} & Omit<SVGAttributes<SVGSVGElement>, 'width' | 'height' | 'children' | 'aria-label'>;

type LaidNode = { id: string; label: string; layer: number; x: number; y: number; h: number; value: number };
type LaidLink = {
  key: string;
  source: LaidNode;
  target: LaidNode;
  value: number;
  tone: SankeyLinkTone;
  thickness: number;
  y0: number;
  y1: number;
};

/** Computes the layout of nodes and links (a pure function). */
export function layoutSankey(
  nodes: SankeyNode[],
  links: SankeyLink[],
  width: number,
  height: number,
  nodeWidth: number,
  nodePadding: number,
): { nodes: LaidNode[]; links: LaidLink[] } {
  const seen = new Set<string>();
  const uniq = nodes.filter((n) => (seen.has(n.id) ? false : (seen.add(n.id), true)));
  const valid = links.filter(
    (l) => seen.has(l.source) && seen.has(l.target) && l.source !== l.target && Number.isFinite(l.value) && l.value > 0,
  );
  const count = uniq.length;
  if (count === 0) return { nodes: [], links: [] };

  // Column assignment: longest path. Even with a cycle, cut off after count iterations.
  const depth = new Map(uniq.map((n) => [n.id, 0]));
  for (let pass = 0; pass < count; pass++) {
    let changed = false;
    for (const l of valid) {
      const next = Math.min((depth.get(l.source) ?? 0) + 1, count - 1);
      if (next > (depth.get(l.target) ?? 0)) {
        depth.set(l.target, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const hasOut = new Set(valid.map((l) => l.source));
  const lastLayer = Math.max(...depth.values());
  for (const n of uniq) if (!hasOut.has(n.id) && valid.some((l) => l.target === n.id)) depth.set(n.id, lastLayer);

  const inSum = new Map<string, number>();
  const outSum = new Map<string, number>();
  for (const l of valid) {
    outSum.set(l.source, (outSum.get(l.source) ?? 0) + l.value);
    inSum.set(l.target, (inSum.get(l.target) ?? 0) + l.value);
  }

  const layers: LaidNode[][] = [];
  const laid = new Map<string, LaidNode>();
  for (const n of uniq) {
    const layer = depth.get(n.id) ?? 0;
    const value = Math.max(inSum.get(n.id) ?? 0, outSum.get(n.id) ?? 0);
    const node: LaidNode = { id: n.id, label: n.label ?? n.id, layer, x: 0, y: 0, h: 0, value };
    (layers[layer] ??= []).push(node);
    laid.set(n.id, node);
  }
  const used = layers.filter((l): l is LaidNode[] => Boolean(l));

  // Vertical scale: the smallest value that fits in every column.
  let ky = Infinity;
  for (const col of used) {
    const total = col.reduce((s, n) => s + n.value, 0);
    if (total <= 0) continue;
    const room = Math.max(height - (col.length - 1) * nodePadding, 1);
    ky = Math.min(ky, room / total);
  }
  if (!Number.isFinite(ky)) ky = 0;

  const columns = Math.max(layers.length, 1);
  const stepX = columns > 1 ? (width - nodeWidth) / (columns - 1) : 0;
  for (const col of used) {
    let y = 0;
    for (const n of col) {
      n.x = n.layer * stepX;
      n.y = y;
      n.h = n.value * ky;
      y += n.h + nodePadding;
    }
  }

  const outLinks = new Map<string, SankeyLink[]>();
  const inLinks = new Map<string, SankeyLink[]>();
  for (const l of valid) {
    (outLinks.get(l.source) ?? outLinks.set(l.source, []).get(l.source)!).push(l);
    (inLinks.get(l.target) ?? inLinks.set(l.target, []).get(l.target)!).push(l);
  }
  const y0 = new Map<SankeyLink, number>();
  const y1 = new Map<SankeyLink, number>();
  for (const n of laid.values()) {
    let cursor = n.y;
    for (const l of [...(outLinks.get(n.id) ?? [])].sort((a, b) => laid.get(a.target)!.y - laid.get(b.target)!.y)) {
      y0.set(l, cursor + (l.value * ky) / 2);
      cursor += l.value * ky;
    }
    cursor = n.y;
    for (const l of [...(inLinks.get(n.id) ?? [])].sort((a, b) => laid.get(a.source)!.y - laid.get(b.source)!.y)) {
      y1.set(l, cursor + (l.value * ky) / 2);
      cursor += l.value * ky;
    }
  }

  return {
    nodes: [...laid.values()],
    links: valid.map((l, i) => ({
      key: `${l.source}->${l.target}#${i}`,
      source: laid.get(l.source)!,
      target: laid.get(l.target)!,
      value: l.value,
      tone: l.tone ?? 'normal',
      thickness: l.value * ky,
      y0: y0.get(l) ?? 0,
      y1: y1.get(l) ?? 0,
    })),
  };
}

/** Sankey diagram (shows flow branching and merging by band thickness). Nodes can be selected, and selecting one highlights its connected links. */
export function SankeyChart({
  nodes,
  links,
  width = 480,
  height = 240,
  nodeWidth = 12,
  nodePadding = 12,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...rest
}: SankeyChartProps) {
  const uid = useId();
  const [inner, setInner] = useState<string | null>(defaultSelected);
  const controlled = selectedProp !== undefined;
  const selected = controlled ? selectedProp : inner;

  const layout = layoutSankey(nodes, links, width, height, nodeWidth, nodePadding);

  const choose = (id: string) => {
    if (disabled) return;
    const next = selected === id ? null : id;
    if (!controlled) setInner(next);
    onSelectedChange?.(next);
  };
  const onKeyDown = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(id);
    }
  };

  const classes = ['rgu-sankey', disabled ? 'rgu-sankey--disabled' : '', className].filter(Boolean).join(' ');
  const hasSelection = selected !== null && layout.nodes.some((n) => n.id === selected);

  return (
    <svg
      {...rest}
      role="group"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      viewBox={`0 0 ${width} ${height}`}
      className={classes}
    >
      <g className="rgu-sankey__links">
        {layout.links.map((l) => {
          const active = hasSelection && (l.source.id === selected || l.target.id === selected);
          const dim = hasSelection && !active;
          const x0 = l.source.x + nodeWidth;
          const x1 = l.target.x;
          const mid = (x0 + x1) / 2;
          const cls = [
            'rgu-sankey__link',
            `rgu-sankey__link--${l.tone}`,
            active ? 'rgu-sankey__link--active' : '',
            dim ? 'rgu-sankey__link--dim' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <path
              key={l.key}
              className={cls}
              d={`M${x0},${l.y0} C${mid},${l.y0} ${mid},${l.y1} ${x1},${l.y1}`}
              strokeWidth={Math.max(l.thickness, 0)}
              fill="none"
            >
              <title>{`${l.source.label} → ${l.target.label}: ${l.value}`}</title>
            </path>
          );
        })}
      </g>
      <g className="rgu-sankey__nodes">
        {layout.nodes.map((n) => {
          const isSelected = hasSelection && n.id === selected;
          const leftHalf = n.x + nodeWidth / 2 <= width / 2;
          return (
            <g
              key={n.id}
              id={`${uid}-${n.id}`}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-pressed={isSelected}
              aria-disabled={disabled || undefined}
              aria-label={`${n.label}: ${n.value}`}
              className={['rgu-sankey__node', isSelected ? 'rgu-sankey__node--selected' : ''].filter(Boolean).join(' ')}
              onClick={() => choose(n.id)}
              onKeyDown={(e) => onKeyDown(e, n.id)}
            >
              <rect className="rgu-sankey__node-rect" x={n.x} y={n.y} width={nodeWidth} height={Math.max(n.h, 0)} />
              <text
                className="rgu-sankey__label"
                x={leftHalf ? n.x + nodeWidth + 6 : n.x - 6}
                y={n.y + n.h / 2}
                textAnchor={leftHalf ? 'start' : 'end'}
                dominantBaseline="middle"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
