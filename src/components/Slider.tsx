import { useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

const decimals = (n: number) => {
  const text = String(n);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
};

/**
 * Clamps the value to [lo, hi] and rounds it to a multiple of step starting from min (shared internally; not a public API).
 * @internal
 */
export function snapToStep(raw: number, min: number, max: number, step: number, lo = min, hi = max): number {
  const stepped = min + Math.round((raw - min) / step) * step;
  const places = Math.max(decimals(step), decimals(min));
  const fixed = Number(stepped.toFixed(places));
  return Math.min(hi, Math.max(lo, fixed));
}

/** @internal For sharing between Slider and RangeSlider (not a public API). */
export type SliderBaseProps = {
  min: number;
  max: number;
  step: number;
  /** Thumb values (ascending). One means a single value, two means a range. */
  values: number[];
  onValuesChange: (values: number[]) => void;
  /** Accessible name for each thumb. */
  thumbLabels: (string | undefined)[];
  label?: ReactNode;
  showValue?: boolean;
  formatValue: (values: number[]) => string;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

/**
 * Foundation shared by Slider and RangeSlider (internal). Handles thumb rendering, keyboard, and pointer interaction.
 * @internal
 */
export function SliderBase({
  min,
  max,
  step,
  values,
  onValuesChange,
  thumbLabels,
  label,
  showValue = false,
  formatValue,
  disabled = false,
  className,
  id,
  ...rest
}: SliderBaseProps) {
  const generated = useId();
  const baseId = id ?? generated;
  const labelId = `${baseId}-label`;
  const controlRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<number | null>(null);
  const classes = ['rgu-slider', className].filter(Boolean).join(' ');
  const span = max - min;
  const percent = (v: number) => (span <= 0 ? 0 : ((v - min) / span) * 100);
  const last = values.length - 1;

  // Range thumb i can move in (in range selection, it does not cross the neighboring thumb)
  const bounds = (i: number): [number, number] => [i > 0 ? values[i - 1]! : min, i < last ? values[i + 1]! : max];

  const setThumb = (i: number, raw: number) => {
    const [lo, hi] = bounds(i);
    const next = snapToStep(raw, min, max, step, lo, hi);
    if (next === values[i]) return;
    const copy = values.slice();
    copy[i] = next;
    onValuesChange(copy);
  };

  const valueAt = (clientX: number) => {
    const rect = controlRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return min;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return min + ratio * span;
  };

  const handleKeyDown = (i: number) => (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const [lo, hi] = bounds(i);
    const current = values[i]!;
    let next: number | undefined;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = current + step;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = current - step;
        break;
      case 'PageUp':
        next = current + step * 10;
        break;
      case 'PageDown':
        next = current - step * 10;
        break;
      case 'Home':
        next = lo;
        break;
      case 'End':
        next = hi;
        break;
    }
    if (next === undefined) return;
    event.preventDefault();
    setThumb(i, next);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    const target = valueAt(event.clientX);
    // Move the nearest thumb (if equidistant: the previous thumb when the target is below, the next thumb when above)
    let index = 0;
    let best = Infinity;
    values.forEach((v, i) => {
      const distance = Math.abs(v - target);
      if (distance < best || (distance === best && target > v)) {
        best = distance;
        index = i;
      }
    });
    activeRef.current = index;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setThumb(index, target);
    controlRef.current?.querySelectorAll<HTMLElement>('[role="slider"]')[index]?.focus();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activeRef.current === null) return;
    setThumb(activeRef.current, valueAt(event.clientX));
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    activeRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const start = values.length > 1 ? percent(values[0]!) : 0;
  const end = percent(values[last]!);

  return (
    <div {...rest} id={baseId} className={classes} data-disabled={disabled ? 'true' : undefined}>
      {(has(label) || showValue) && (
        <div className="rgu-slider__head">
          {has(label) && (
            <span id={labelId} className="rgu-slider__label">
              {label}
            </span>
          )}
          {showValue && <span className="rgu-slider__value">{formatValue(values)}</span>}
        </div>
      )}
      <div
        ref={controlRef}
        className="rgu-slider__control"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="rgu-slider__track">
          <div className="rgu-slider__fill" style={{ left: `${start}%`, width: `${end - start}%` }} />
        </div>
        {values.map((v, i) => {
          const thumbId = `${baseId}-thumb-${i}`;
          const [lo, hi] = bounds(i);
          const own = thumbLabels[i];
          return (
            <div
              key={i}
              id={thumbId}
              role="slider"
              className="rgu-slider__thumb"
              tabIndex={disabled ? -1 : 0}
              aria-label={own}
              aria-labelledby={has(label) ? (own ? `${labelId} ${thumbId}` : labelId) : undefined}
              aria-orientation="horizontal"
              aria-valuemin={lo}
              aria-valuemax={hi}
              aria-valuenow={v}
              aria-disabled={disabled ? true : undefined}
              style={{ left: `${percent(v)}%` }}
              onKeyDown={handleKeyDown(i)}
            />
          );
        })}
      </div>
    </div>
  );
}

export type SliderProps = {
  /** When given, controlled mode (the consumer owns the value). */
  value?: number;
  /** Initial value in uncontrolled mode (defaults to min). */
  defaultValue?: number;
  /** Called when the value changes (drag, click, key operation). */
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  /** Show the current value in the heading row. */
  showValue?: boolean;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

/** Range thumb. Supports arrow keys (±step), PageUp/PageDown (±10 step), and Home/End. */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue,
  disabled,
  className,
  'aria-label': ariaLabel,
  ...rest
}: SliderProps) {
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = snapToStep(value !== undefined ? value : inner, min, max, step);
  return (
    <SliderBase
      {...rest}
      min={min}
      max={max}
      step={step}
      values={[current]}
      onValuesChange={([next]) => {
        if (value === undefined) setInner(next!);
        onValueChange?.(next!);
      }}
      thumbLabels={[ariaLabel]}
      label={label}
      showValue={showValue}
      formatValue={([v]) => String(v)}
      disabled={disabled}
      className={className}
    />
  );
}
