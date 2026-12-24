import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent } from 'react';

export type SunburstNode = {
  /**
   * Identifier for selection. If omitted, it is the position in the hierarchy (a chain of #-prefixed indices such as "#0", "#0.1").
   * To avoid clashing with position keys, id must not start with #. Also, id must be unique across the whole tree.
   */
  id?: string;
  name: string;
  /** Size of a leaf. Can be omitted on nodes with children, in which case it is the sum of the children. */
  value?: number;
  children?: SunburstNode[];
};

export type SunburstChartProps = {
  /** Top-level branches. Each branch gets deeper from the inside of the ring to the outside. */
  data: SunburstNode[];
  /** Key of the selected segment (when given, controlled mode. null means no selection). */
  value?: string | null;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string | null;
  /** Called when the selection changes (click, Enter/Space). Acting on the same segment again gives null (deselect). */
  onValueChange?: (value: string | null) => void;
  /** Display format of values (used for the center readout and the accessible name). */
  formatValue?: (value: number) => string;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

type Slice = {
  key: string;
  name: string;
  value: number;
  depth: number;
  start: number;
  end: number;
  branch: number;
  parent: string | null;
  children: string[];
};

const RADIUS = 50;
const HOLE = 16;
const PALETTE_SIZE = 6;
const FULL = Math.PI * 2;

const sumOf = (node: SunburstNode): number => {
  if (node.children && node.children.length > 0) {
    const total = node.children.reduce((acc, c) => acc + sumOf(c), 0);
    return total;
  }
  return Number.isFinite(node.value) && (node.value as number) > 0 ? (node.value as number) : 0;
};

/** Flattens the tree into ring segments (start angle, end angle, depth). Branches of size 0 are dropped. */
function layout(data: SunburstNode[]): { slices: Slice[]; total: number; depth: number } {
  const slices: Slice[] = [];
  const total = data.reduce((acc, n) => acc + sumOf(n), 0);
  let maxDepth = 0;

  const walk = (
    nodes: SunburstNode[],
    prefix: string,
    depth: number,
    from: number,
    span: number,
    parentTotal: number,
    parent: string | null,
    branch: number | null,
  ): string[] => {
    const keys: string[] = [];
    let cursor = from;
    nodes.forEach((node, index) => {
      const size = sumOf(node);
      if (size <= 0) return;
      const sweep = (size / parentTotal) * span;
      const path = prefix === '' ? String(index) : `${prefix}.${index}`;
      // Prefix position keys with '#' so they do not clash with the user's ids (such as '1').
      const key = node.id ?? `#${path}`;
      const slice: Slice = {
        key,
        name: node.name,
        value: size,
        depth,
        start: cursor,
        end: cursor + sweep,
        branch: branch ?? keys.length,
        parent,
        children: [],
      };
      slices.push(slice);
      keys.push(key);
      maxDepth = Math.max(maxDepth, depth);
      if (node.children && node.children.length > 0) {
        slice.children = walk(node.children, path, depth + 1, cursor, sweep, size, key, slice.branch);
      }
      cursor += sweep;
    });
    return keys;
  };

  walk(data, '', 0, 0, FULL, total, null, null);
  return { slices, total, depth: maxDepth + 1 };
}

const point = (radius: number, angle: number) =>
  `${(radius * Math.sin(angle)).toFixed(3)} ${(-radius * Math.cos(angle)).toFixed(3)}`;

/** Outline of one ring slice (inner radius r0, outer radius r1, angles a0 to a1). A full circle is drawn as two half-circle slices. */
function arcPath(r0: number, r1: number, a0: number, a1: number): string {
  if (a1 - a0 >= FULL - 1e-6) {
    const mid = a0 + Math.PI;
    return `${arcPath(r0, r1, a0, mid)} ${arcPath(r0, r1, mid, a1)}`;
  }
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return [
    `M ${point(r1, a0)}`,
    `A ${r1} ${r1} 0 ${large} 1 ${point(r1, a1)}`,
    `L ${point(r0, a1)}`,
    `A ${r0} ${r0} 0 ${large} 0 ${point(r0, a0)}`,
    'Z',
  ].join(' ');
}

/**
 * Chart that shows proportions by stacking the hierarchy in concentric rings. Per-branch colors and boundary lines come from theme tokens (--rgu-sunburst-*).
 * Segments are selected by click or Enter/Space (acting again deselects). Arrow keys move to the neighbor, parent, or child.
 */
export function SunburstChart({
  data,
  value,
  defaultValue = null,
  onValueChange,
  formatValue = String,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...rest
}: SunburstChartProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const [rover, setRover] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const refs = useRef(new Map<string, SVGPathElement>());
  const { slices, total, depth } = layout(data);
  const byKey = new Map(slices.map((s) => [s.key, s]));
  const selected = value !== undefined ? value : inner;
  const selectedSlice = selected !== null ? byKey.get(selected) : undefined;
  const tabStop = rover !== null && byKey.has(rover) ? rover : (slices[0]?.key ?? null);
  const shown = (hover !== null ? byKey.get(hover) : undefined) ?? selectedSlice;
  const classes = ['rgu-sunburst', className].filter(Boolean).join(' ');
  const ring = depth > 0 ? (RADIUS - HOLE) / depth : 0;

  const toggle = (key: string) => {
    if (disabled) return;
    const next = selected === key ? null : key;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const focusKey = (key: string | null | undefined) => {
    if (key === null || key === undefined) return;
    setRover(key);
    refs.current.get(key)?.focus();
  };

  const siblingsOf = (slice: Slice) =>
    slice.parent === null
      ? slices.filter((s) => s.parent === null).map((s) => s.key)
      : (byKey.get(slice.parent)?.children ?? []);

  const handleKeyDown = (event: KeyboardEvent<SVGPathElement>, slice: Slice) => {
    if (disabled) return;
    const siblings = siblingsOf(slice);
    const at = siblings.indexOf(slice.key);
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        toggle(slice.key);
        break;
      case 'ArrowRight':
        event.preventDefault();
        focusKey(siblings[(at + 1) % siblings.length]);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        focusKey(siblings[(at - 1 + siblings.length) % siblings.length]);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusKey(slice.parent);
        break;
      case 'ArrowDown':
        event.preventDefault();
        focusKey(slice.children[0]);
        break;
      case 'Home':
        event.preventDefault();
        focusKey(siblings[0]);
        break;
      case 'End':
        event.preventDefault();
        focusKey(siblings[siblings.length - 1]);
        break;
      default:
    }
  };

  const describe = (slice: Slice) => {
    const percent = total > 0 ? Math.round((slice.value / total) * 1000) / 10 : 0;
    return `${slice.name}: ${formatValue(slice.value)}（${percent}%）`;
  };

  return (
    <div {...rest} className={classes} data-disabled={disabled ? 'true' : undefined}>
      <svg className="rgu-sunburst__svg" viewBox="-50 -50 100 100" role="group" aria-label={ariaLabel}>
        {slices.map((slice) => {
          const isSelected = selected === slice.key;
          return (
            <path
              key={slice.key}
              ref={(el) => {
                if (el) refs.current.set(slice.key, el);
                else refs.current.delete(slice.key);
              }}
              className="rgu-sunburst__slice"
              d={arcPath(HOLE + slice.depth * ring, HOLE + (slice.depth + 1) * ring, slice.start, slice.end)}
              role="button"
              tabIndex={disabled ? -1 : slice.key === tabStop ? 0 : -1}
              aria-label={describe(slice)}
              aria-pressed={isSelected}
              aria-disabled={disabled || undefined}
              data-key={slice.key}
              data-depth={slice.depth}
              data-branch={(slice.branch % PALETTE_SIZE) + 1}
              data-selected={isSelected ? 'true' : undefined}
              onClick={() => toggle(slice.key)}
              onKeyDown={(event) => handleKeyDown(event, slice)}
              onFocus={() => setRover(slice.key)}
              onMouseEnter={() => !disabled && setHover(slice.key)}
              onMouseLeave={() => setHover(null)}
            />
          );
        })}
      </svg>
      <div className="rgu-sunburst__center" aria-hidden="true">
        {shown ? (
          <>
            <span className="rgu-sunburst__name">{shown.name}</span>
            <span className="rgu-sunburst__value">{formatValue(shown.value)}</span>
          </>
        ) : (
          <span className="rgu-sunburst__value">{formatValue(total)}</span>
        )}
      </div>
    </div>
  );
}
