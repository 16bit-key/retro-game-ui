import { useState } from 'react';
import type { KeyboardEvent, ReactNode, SVGAttributes } from 'react';

export interface CirclePackingItem {
  /** Must be unique across the whole hierarchy (used for React keys and for identifying the selection, so duplicates across levels are not allowed). */
  id: string;
  label: string;
  /** Value of a leaf (proportional to the circle's area). Ignored on items with children, whose children's total is used. */
  value?: number;
  children?: CirclePackingItem[];
}

export interface CirclePackingProps
  extends Omit<SVGAttributes<SVGSVGElement>, 'viewBox' | 'children' | 'defaultValue' | 'onChange'> {
  items: CirclePackingItem[];
  /** Id of the selected leaf (controlled). When set, leaves become selectable. */
  value?: string | null;
  /** Initial selection (uncontrolled). When set, leaves become selectable. */
  defaultValue?: string | null;
  /** When the leaf selection changes. Choosing the same leaf again gives null (deselect). */
  onValueChange?: (id: string | null) => void;
  disabled?: boolean;
  /** Changes how the value added to a leaf's title is displayed. */
  formatValue?: (value: number) => ReactNode;
}

const SIZE = 100;
const FONT = 4;
const EPS = 1e-9;

interface Point {
  x: number;
  y: number;
}

interface Laid {
  item: CirclePackingItem;
  r: number;
  x: number;
  y: number;
  leaf: boolean;
  total: number;
  kids: Laid[];
}

/** Packs a list of radii without overlap (in descending order, choosing the position tangent to existing circles that is closest to the center). */
function pack(radii: number[]): Point[] {
  const order = radii.map((_, i) => i).sort((a, b) => radii[b]! - radii[a]!);
  const pos: Point[] = new Array<Point>(radii.length);
  const placed: number[] = [];
  for (const i of order) {
    const r = radii[i]!;
    if (placed.length === 0) {
      pos[i] = { x: 0, y: 0 };
    } else if (placed.length === 1) {
      pos[i] = { x: radii[placed[0]!]! + r, y: 0 };
    } else {
      let cx = 0;
      let cy = 0;
      let w = 0;
      for (const p of placed) {
        const a = radii[p]! ** 2;
        cx += pos[p]!.x * a;
        cy += pos[p]!.y * a;
        w += a;
      }
      cx /= w;
      cy /= w;
      let best: Point | null = null;
      let bestD = Infinity;
      for (let a = 0; a < placed.length; a++) {
        for (let b = a + 1; b < placed.length; b++) {
          const pa = placed[a]!;
          const pb = placed[b]!;
          const A = pos[pa]!;
          const B = pos[pb]!;
          const da = radii[pa]! + r;
          const db = radii[pb]! + r;
          const dx = B.x - A.x;
          const dy = B.y - A.y;
          const d = Math.hypot(dx, dy);
          if (d < EPS || d > da + db || d < Math.abs(da - db)) continue;
          const l = (da * da - db * db + d * d) / (2 * d);
          const h = Math.sqrt(Math.max(da * da - l * l, 0));
          const mx = A.x + (dx * l) / d;
          const my = A.y + (dy * l) / d;
          for (const s of [1, -1]) {
            const c: Point = { x: mx + (s * h * -dy) / d, y: my + (s * h * dx) / d };
            if (placed.some((p) => Math.hypot(pos[p]!.x - c.x, pos[p]!.y - c.y) < radii[p]! + r - 1e-6)) continue;
            const dist = Math.hypot(c.x - cx, c.y - cy);
            if (dist < bestD) {
              bestD = dist;
              best = c;
            }
          }
        }
      }
      pos[i] = best ?? { x: placed.reduce((m, p) => Math.max(m, pos[p]!.x + radii[p]!), 0) + r, y: 0 };
    }
    placed.push(i);
  }
  return pos;
}

/** The circle enclosing a group of circles (an approximation using the center of the bounding box). */
function enclose(pos: Point[], radii: number[]) {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  pos.forEach((p, i) => {
    x0 = Math.min(x0, p.x - radii[i]!);
    x1 = Math.max(x1, p.x + radii[i]!);
    y0 = Math.min(y0, p.y - radii[i]!);
    y1 = Math.max(y1, p.y + radii[i]!);
  });
  const x = (x0 + x1) / 2;
  const y = (y0 + y1) / 2;
  const r = pos.reduce((m, p, i) => Math.max(m, Math.hypot(p.x - x, p.y - y) + radii[i]!), 0);
  return { x, y, r };
}

/** Packs the siblings and returns the radius of the enclosing circle. Coordinates are rearranged so the enclosing circle's center is the origin. */
function packGroup(nodes: Laid[]): number {
  const gap = 0.04 * nodes.reduce((m, n) => Math.max(m, n.r), 0);
  const radii = nodes.map((n) => n.r + gap);
  const pos = pack(radii);
  const c = enclose(pos, radii);
  nodes.forEach((n, i) => {
    n.x = pos[i]!.x - c.x;
    n.y = pos[i]!.y - c.y;
  });
  return c.r;
}

function layout(item: CirclePackingItem): Laid | null {
  if (item.children && item.children.length > 0) {
    const kids = item.children.map(layout).filter((k): k is Laid => k !== null);
    if (kids.length === 0) return null;
    const r = packGroup(kids);
    return { item, r, x: 0, y: 0, leaf: false, total: kids.reduce((s, k) => s + k.total, 0), kids };
  }
  const v = item.value;
  if (v === undefined || !Number.isFinite(v) || v <= 0) return null;
  return { item, r: Math.sqrt(v), x: 0, y: 0, leaf: true, total: v, kids: [] };
}

interface Flat {
  laid: Laid;
  x: number;
  y: number;
  r: number;
  depth: number;
}

function flatten(nodes: Laid[], ox: number, oy: number, k: number, depth: number, out: Flat[]) {
  for (const n of nodes) {
    const x = ox + n.x * k;
    const y = oy + n.y * k;
    out.push({ laid: n, x, y, r: n.r * k, depth });
    flatten(n.kids, x, y, k, depth + 1, out);
  }
}

/** Shows hierarchical numeric data as nested circles whose areas represent ratios. Leaves can optionally be selected. */
export function CirclePacking({
  items,
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  formatValue,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: CirclePackingProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selectable = value !== undefined || defaultValue !== null || onValueChange !== undefined;
  const selected = value !== undefined ? value : inner;

  const tops = items.map(layout).filter((n): n is Laid => n !== null);
  const flat: Flat[] = [];
  if (tops.length > 0) {
    const r = packGroup(tops);
    flatten(tops, SIZE / 2, SIZE / 2, SIZE / 2 / r, 0, flat);
  }

  const choose = (id: string) => {
    if (disabled) return;
    const next = selected === id ? null : id;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const onKeyDown = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(id);
    }
  };

  const labelled = ariaLabel !== undefined || labelledBy !== undefined;
  const classes = ['rgu-circle-packing', disabled && 'rgu-circle-packing--disabled', className]
    .filter(Boolean)
    .join(' ');
  const show = formatValue ?? ((v: number) => v);

  return (
    <svg
      {...rest}
      className={classes}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role={selectable ? 'group' : labelled ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-hidden={!selectable && !labelled ? true : undefined}
      aria-disabled={selectable && disabled ? true : undefined}
    >
      {flat.map(({ laid, x, y, r, depth }) => {
        const { item, leaf } = laid;
        const isSel = leaf && selected === item.id;
        const nodeClasses = [
          'rgu-circle-packing__node',
          leaf ? 'rgu-circle-packing__node--leaf' : 'rgu-circle-packing__node--group',
          isSel && 'rgu-circle-packing__node--selected',
        ]
          .filter(Boolean)
          .join(' ');
        const interactive = leaf && selectable;
        const fits = leaf && item.label.length * FONT <= r * 1.7 && r >= FONT;
        return (
          <g
            key={item.id}
            className={nodeClasses}
            data-depth={depth}
            role={interactive ? 'button' : undefined}
            aria-label={interactive ? item.label : undefined}
            aria-pressed={interactive ? isSel : undefined}
            aria-disabled={interactive && disabled ? true : undefined}
            tabIndex={interactive && !disabled ? 0 : undefined}
            onClick={interactive ? () => choose(item.id) : undefined}
            onKeyDown={interactive ? (e) => onKeyDown(e, item.id) : undefined}
          >
            <title>{leaf ? `${item.label}: ${show(laid.total)}` : item.label}</title>
            <circle className="rgu-circle-packing__circle" cx={x} cy={y} r={r} />
            {fits && (
              <text
                className="rgu-circle-packing__label"
                x={x}
                y={y}
                fontSize={FONT}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {item.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
