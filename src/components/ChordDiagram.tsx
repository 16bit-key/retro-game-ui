import { useState } from 'react';
import type { HTMLAttributes } from 'react';

export type ChordNode = { id: string; label?: string };
export type ChordLink = { source: string; target: string; value: number };

export type ChordDiagramProps = {
  /** Flows between nodes. Self-loops, non-positive values, and non-finite values are ignored. */
  links: ChordLink[];
  /** Order and display names of the nodes. If omitted, the order of appearance in links, with id used as the display name. */
  nodes?: ChordNode[];
  /** id of the selected node (null for no selection). When given, controlled mode. */
  value?: string | null;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string | null;
  /** Called when the selection changes (legend button, arc click). Re-selecting the same node gives null. */
  onValueChange?: (value: string | null) => void;
  /** Disable selection. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

const RADIUS = 40;
const THICKNESS = 4;
const GAP = (2 * Math.PI) / 180;
const PALETTE_SIZE = 5;

const point = (angle: number, r: number) => `${(Math.cos(angle) * r).toFixed(3)},${(Math.sin(angle) * r).toFixed(3)}`;

const arcTo = (a0: number, a1: number, r: number) =>
  `A${r},${r} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 >= a0 ? 1 : 0} ${point(a1, r)}`;

/** Arc (band on the outer circumference). */
const bandPath = (a0: number, a1: number) =>
  `M${point(a0, RADIUS)} ${arcTo(a0, a1, RADIUS)} L${point(a1, RADIUS + THICKNESS)} ${arcTo(a1, a0, RADIUS + THICKNESS)} Z`;

/** Ribbon that connects two arc segments with a curve through the center. */
const ribbonPath = (s0: number, s1: number, t0: number, t1: number) =>
  `M${point(s0, RADIUS)} ${arcTo(s0, s1, RADIUS)} Q0,0 ${point(t0, RADIUS)} ${arcTo(t0, t1, RADIUS)} Q0,0 ${point(s0, RADIUS)} Z`;

/**
 * Chord diagram that shows flows between nodes with arcs and ribbons on a circle. Arc length is proportional to the total flow in and out of the node.
 * Labels and interaction are handled by the legend (buttons) below the diagram, and selecting dims everything except the related ribbons.
 * Selection is available only when one of the selection props (value / defaultValue / onValueChange) is passed.
 */
export function ChordDiagram({
  links,
  nodes,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  ...rest
}: ChordDiagramProps) {
  const [inner, setInner] = useState<string | null>(defaultValue ?? null);
  const selectable = value !== undefined || defaultValue !== undefined || onValueChange !== undefined;
  const requested = value !== undefined ? value : inner;

  const valid = links.filter((l) => l.source !== l.target && Number.isFinite(l.value) && l.value > 0);
  const known = new Map<string, string>();
  if (nodes) {
    for (const n of nodes) if (!known.has(n.id)) known.set(n.id, n.label ?? n.id);
  } else {
    for (const l of valid) {
      if (!known.has(l.source)) known.set(l.source, l.source);
      if (!known.has(l.target)) known.set(l.target, l.target);
    }
  }
  const drawn = valid.filter((l) => known.has(l.source) && known.has(l.target));
  const ids = [...known.keys()];

  const totals = new Map<string, number>(ids.map((id) => [id, 0]));
  for (const l of drawn) {
    totals.set(l.source, totals.get(l.source)! + l.value);
    totals.set(l.target, totals.get(l.target)! + l.value);
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0);
  const active = ids.filter((id) => totals.get(id)! > 0).length;
  const unit = sum > 0 ? (2 * Math.PI - active * GAP) / sum : 0;

  // Start of each node's arc and the allocation position of ribbons. Nodes with 0 flow have no arc.
  const start = new Map<string, number>();
  const cursor = new Map<string, number>();
  let angle = -Math.PI / 2;
  for (const id of ids) {
    const total = totals.get(id)!;
    start.set(id, angle);
    cursor.set(id, angle);
    if (total > 0) angle += total * unit + GAP;
  }

  const ribbons = drawn.map((link, key) => {
    const span = link.value * unit;
    const s0 = cursor.get(link.source)!;
    cursor.set(link.source, s0 + span);
    const t0 = cursor.get(link.target)!;
    cursor.set(link.target, t0 + span);
    return { link, key, d: ribbonPath(s0, s0 + span, t0, t0 + span) };
  });

  const selected = requested !== null && requested !== undefined && known.has(requested) ? requested : null;
  const palette = (id: string) => `rgu-chord__c${ids.indexOf(id) % PALETTE_SIZE}`;

  const toggle = (id: string) => {
    if (!selectable || disabled) return;
    const next = selected === id ? null : id;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const classes = ['rgu-chord', disabled && 'rgu-chord--disabled', className].filter(Boolean).join(' ');
  const labelled = rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined;

  return (
    <div {...rest} className={classes} role={labelled ? 'group' : undefined}>
      <svg className="rgu-chord__svg" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
        <g className="rgu-chord__ribbons">
          {ribbons.map(({ link, key, d }) => (
            <path
              key={key}
              d={d}
              className={[
                'rgu-chord__ribbon',
                palette(link.source),
                selected !== null && link.source !== selected && link.target !== selected && 'rgu-chord__ribbon--dim',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          ))}
        </g>
        <g className="rgu-chord__arcs">
          {ids.map((id) => {
            const total = totals.get(id)!;
            if (total <= 0) return null;
            const a0 = start.get(id)!;
            return (
              <path
                key={id}
                d={bandPath(a0, a0 + total * unit)}
                className={[
                  'rgu-chord__arc',
                  palette(id),
                  selected === id && 'rgu-chord__arc--selected',
                  selected !== null && selected !== id && 'rgu-chord__arc--dim',
                  selectable && !disabled && 'rgu-chord__arc--interactive',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => toggle(id)}
              />
            );
          })}
        </g>
      </svg>
      <ul className="rgu-chord__legend">
        {ids.map((id) => {
          const body = (
            <>
              <span className={`rgu-chord__swatch ${palette(id)}`} aria-hidden="true" />
              <span className="rgu-chord__name">{known.get(id)}</span>
              <span className="rgu-chord__total">{totals.get(id)}</span>
            </>
          );
          return (
            <li key={id} className="rgu-chord__legend-item">
              {selectable ? (
                <button
                  type="button"
                  className="rgu-chord__button"
                  aria-pressed={selected === id}
                  disabled={disabled}
                  onClick={() => toggle(id)}
                >
                  {body}
                </button>
              ) : (
                <span className="rgu-chord__static">{body}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
