import { useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { snapToStep } from './Slider';

export type CurvePoint = { x: number; y: number };

export type CurveEditorProps = {
  /** When set, controlled mode (the consumer owns the control points). In ascending order of x. */
  value?: CurvePoint[];
  /** Initial value in uncontrolled mode (if omitted, a straight line from bottom left to top right). */
  defaultValue?: CurvePoint[];
  /** Called when the control points change (drag, keyboard, add, delete). */
  onValueChange?: (value: CurvePoint[]) => void;
  /** Minimum value shared by x and y. */
  min?: number;
  /** Maximum value shared by x and y. */
  max?: number;
  step?: number;
  /** Clicking an empty area adds a control point (default true). */
  addable?: boolean;
  /** Maximum number of control points. */
  maxPoints?: number;
  /** Heading. */
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';
const GRID_LINES = 3;
const SIZE = 100;

/**
 * Turns a monotone cubic interpolation (no overshoot) into a path with SVG Bézier segments.
 * @internal
 */
export function curvePath(points: CurvePoint[], min: number, max: number): string {
  const span = max - min;
  if (points.length === 0 || span <= 0) return '';
  const px = (x: number) => ((x - min) / span) * SIZE;
  const py = (y: number) => SIZE - ((y - min) / span) * SIZE;
  const n = points.length;
  if (n === 1) return `M0 ${py(points[0]!.y)} L${SIZE} ${py(points[0]!.y)}`;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const w = points[i + 1]!.x - points[i]!.x;
    dx.push(w);
    slope.push(w === 0 ? 0 : (points[i + 1]!.y - points[i]!.y) / w);
  }
  const tangent: number[] = new Array<number>(n).fill(0);
  tangent[0] = slope[0]!;
  tangent[n - 1] = slope[n - 2]!;
  for (let i = 1; i < n - 1; i++) {
    tangent[i] = slope[i - 1]! * slope[i]! <= 0 ? 0 : (slope[i - 1]! + slope[i]!) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i]! / slope[i]!;
    const b = tangent[i + 1]! / slope[i]!;
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      tangent[i] = k * a * slope[i]!;
      tangent[i + 1] = k * b * slope[i]!;
    }
  }
  const first = points[0]!;
  const last = points[n - 1]!;
  let d = `M0 ${py(first.y)} L${px(first.x)} ${py(first.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = points[i]!;
    const q = points[i + 1]!;
    const h = dx[i]! / 3;
    d += ` C${px(p.x + h)} ${py(p.y + tangent[i]! * h)} ${px(q.x - h)} ${py(q.y - tangent[i + 1]! * h)} ${px(q.x)} ${py(q.y)}`;
  }
  d += ` L${SIZE} ${py(last.y)}`;
  return d;
}

/**
 * Curve editor. Move control points by dragging / arrow keys, add by clicking an empty area, and delete with Delete / Backspace.
 * The control points at both ends cannot be deleted, and their x is fixed. An intermediate control point's x does not cross its neighbors.
 */
export function CurveEditor({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  addable = true,
  maxPoints = 16,
  label,
  disabled = false,
  className,
  id,
  'aria-label': ariaLabel,
  ...rest
}: CurveEditorProps) {
  const generated = useId();
  const baseId = id ?? generated;
  const labelId = `${baseId}-label`;
  const controlRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<number | null>(null);
  const [inner, setInner] = useState<CurvePoint[]>(
    defaultValue ?? [
      { x: min, y: min },
      { x: max, y: max },
    ],
  );
  const points = value !== undefined ? value : inner;
  const span = max - min;
  const pct = (v: number) => (span <= 0 ? 0 : ((v - min) / span) * 100);
  const last = points.length - 1;
  const classes = ['rgu-curve-editor', className].filter(Boolean).join(' ');

  const commit = (next: CurvePoint[]) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const move = (i: number, rawX: number, rawY: number) => {
    const lo = i > 0 ? points[i - 1]!.x : min;
    const hi = i < last ? points[i + 1]!.x : max;
    // Fix x at both ends (so the curve covers the whole domain)
    const x = i === 0 || i === last ? points[i]!.x : snapToStep(rawX, min, max, step, lo, hi);
    const y = snapToStep(rawY, min, max, step);
    if (x === points[i]!.x && y === points[i]!.y) return;
    const copy = points.slice();
    copy[i] = { x, y };
    commit(copy);
  };

  const toValue = (clientX: number, clientY: number): CurvePoint => {
    const rect = controlRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return { x: min, y: min };
    const rx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const ry = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    return { x: min + rx * span, y: max - ry * span };
  };

  const focusPoint = (i: number) => {
    controlRef.current?.querySelectorAll<HTMLElement>('[role="slider"]')[i]?.focus();
  };

  const handlePointDown = (i: number) => (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.stopPropagation();
    activeRef.current = i;
    controlRef.current?.setPointerCapture?.(event.pointerId);
    event.currentTarget.focus();
  };

  const handleAreaDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0 || !addable || points.length >= maxPoints) return;
    const at = toValue(event.clientX, event.clientY);
    const x = snapToStep(at.x, min, max, step);
    const y = snapToStep(at.y, min, max, step);
    // Do not add at the same x as an existing control point (the curve would no longer be a function)
    if (points.some((p) => p.x === x)) return;
    let index = points.findIndex((p) => p.x > x);
    if (index === -1) index = points.length;
    const copy = points.slice();
    copy.splice(index, 0, { x, y });
    commit(copy);
    activeRef.current = index;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    // The added control point appears on the next render, so focus it after rendering
    queueMicrotask(() => focusPoint(index));
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activeRef.current === null) return;
    const at = toValue(event.clientX, event.clientY);
    move(activeRef.current, at.x, at.y);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    activeRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const handleKeyDown = (i: number) => (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const p = points[i]!;
    switch (event.key) {
      case 'ArrowRight':
        move(i, p.x + step, p.y);
        break;
      case 'ArrowLeft':
        move(i, p.x - step, p.y);
        break;
      case 'ArrowUp':
        move(i, p.x, p.y + step);
        break;
      case 'ArrowDown':
        move(i, p.x, p.y - step);
        break;
      case 'PageUp':
        move(i, p.x, p.y + step * 10);
        break;
      case 'PageDown':
        move(i, p.x, p.y - step * 10);
        break;
      case 'Home':
        move(i, p.x, max);
        break;
      case 'End':
        move(i, p.x, min);
        break;
      case 'Delete':
      case 'Backspace': {
        if (i === 0 || i === last) return;
        event.preventDefault();
        commit(points.filter((_, k) => k !== i));
        queueMicrotask(() => focusPoint(Math.min(i, last - 2)));
        return;
      }
      default:
        return;
    }
    event.preventDefault();
  };

  const gridAt = Array.from({ length: GRID_LINES }, (_, k) => ((k + 1) * SIZE) / (GRID_LINES + 1));

  return (
    <div {...rest} id={baseId} className={classes} data-disabled={disabled ? 'true' : undefined}>
      {has(label) && (
        <span id={labelId} className="rgu-curve-editor__label">
          {label}
        </span>
      )}
      <div
        ref={controlRef}
        className="rgu-curve-editor__control"
        onPointerDown={handleAreaDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <svg
          className="rgu-curve-editor__plot"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          {gridAt.map((g) => (
            <g key={g} className="rgu-curve-editor__grid">
              <line x1={g} y1={0} x2={g} y2={SIZE} />
              <line x1={0} y1={g} x2={SIZE} y2={g} />
            </g>
          ))}
          <path className="rgu-curve-editor__line" d={curvePath(points, min, max)} />
        </svg>
        {points.map((p, i) => {
          const pointId = `${baseId}-point-${i}`;
          return (
            <div
              key={i}
              id={pointId}
              role="slider"
              className="rgu-curve-editor__point"
              tabIndex={disabled ? -1 : 0}
              aria-label={ariaLabel ? `${ariaLabel} ${i + 1}` : undefined}
              aria-labelledby={has(label) ? (ariaLabel ? `${labelId} ${pointId}` : labelId) : undefined}
              aria-orientation="vertical"
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={p.y}
              aria-valuetext={`x ${p.x}, y ${p.y}`}
              aria-disabled={disabled ? true : undefined}
              style={{ left: `${pct(p.x)}%`, top: `${100 - pct(p.y)}%` }}
              onPointerDown={handlePointDown(i)}
              onKeyDown={handleKeyDown(i)}
            />
          );
        })}
      </div>
    </div>
  );
}
