import { useId, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';

type Hsva = { h: number; s: number; v: number; a: number };
type Rgba = { r: number; g: number; b: number; a: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0');

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255;
  };
  return [f(5), f(3), f(1)];
}

function rgbToHsva({ r, g, b, a }: Rgba, fallbackHue: number): Hsva {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const delta = max - Math.min(rn, gn, bn);
  let h = fallbackHue;
  if (delta > 0) {
    if (max === rn) h = 60 * (((gn - bn) / delta + 6) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  return { h, s: max === 0 ? 0 : delta / max, v: max, a };
}

/** Parses '#rgb', '#rgba', '#rrggbb' and '#rrggbbaa' (the # is optional). Returns null if invalid. */
function parseHex(text: string): Rgba | null {
  const m = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text.trim());
  if (!m) return null;
  let digits = m[1]!;
  if (digits.length <= 4) digits = digits.replace(/./g, (c) => c + c);
  const n = (i: number) => parseInt(digits.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: digits.length === 8 ? n(6) / 255 : 1 };
}

function formatHex(color: Hsva, withAlpha: boolean): string {
  const [r, g, b] = hsvToRgb(color.h, color.s, color.v);
  const alpha = withAlpha && color.a < 1 ? hex2(color.a * 255) : '';
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${alpha}`;
}

const HUE_STOPS = [0, 60, 120, 180, 240, 300, 360].map((h) => `hsl(${h} 100% 50%)`).join(', ');

type StripProps = {
  label: string;
  max: number;
  value: number;
  /** The visible value (for aria-valuetext). */
  text: string;
  /** From a position in 0 to 1 to a value. */
  fromRatio: (ratio: number) => number;
  onChange: (value: number) => void;
  background?: string;
  disabled?: boolean;
  className: string;
};

/** Single-row band slider (hue and opacity). The thumb position is given as a ratio. */
function Strip({ label, max, value, text, fromRatio, onChange, background, disabled, className }: StripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const apply = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (disabled || !rect || rect.width <= 0) return;
    onChange(fromRatio(clamp((clientX - rect.left) / rect.width, 0, 1)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const unit = max / 100;
    let next: number | undefined;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = value + Math.max(1, unit);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = value - Math.max(1, unit);
        break;
      case 'PageUp':
        next = value + unit * 10;
        break;
      case 'PageDown':
        next = value - unit * 10;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = max;
        break;
    }
    if (next === undefined) return;
    event.preventDefault();
    onChange(clamp(next, 0, max));
  };

  return (
    <div
      ref={ref}
      className={`rgu-colorpicker__strip ${className}`}
      style={background ? { backgroundImage: background } : undefined}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return;
        dragging.current = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        apply(event.clientX);
        event.currentTarget.querySelector<HTMLElement>('[role="slider"]')?.focus();
      }}
      onPointerMove={(event) => dragging.current && apply(event.clientX)}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <div
        role="slider"
        className="rgu-colorpicker__thumb"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled ? true : undefined}
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={text}
        style={{ left: `${(value / max) * 100}%` }}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}

export type ColorPickerLabels = {
  /** Accessible name of the saturation/brightness surface. */
  surface: string;
  hue: string;
  alpha: string;
  /** Accessible name of the hex input field. */
  input: string;
};

const DEFAULT_LABELS: ColorPickerLabels = {
  surface: '彩度と明度',
  hue: '色相',
  alpha: '不透明度',
  input: '色の値',
};

export type ColorPickerProps = {
  /** Hex color ('#rrggbb', or '#rrggbbaa' if opacity is below 1). When given, the component is controlled. */
  value?: string;
  /** Initial value in uncontrolled mode (defaults to '#000000'). */
  defaultValue?: string;
  /** Called when the color changes (an interaction with the surface, a band or the input field), with the normalized hex string. */
  onValueChange?: (value: string) => void;
  /** Shows the opacity band. If false, always opaque and the value is '#rrggbb'. */
  alpha?: boolean;
  label?: ReactNode;
  labels?: Partial<ColorPickerLabels>;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

const ORIGIN: Hsva = { h: 0, s: 0, v: 0, a: 1 };

/** Color picker. Saturation/brightness surface + hue band + opacity band + hex input field. Each thumb supports arrow keys, PageUp/PageDown and Home/End. */
export function ColorPicker({
  value,
  defaultValue,
  onValueChange,
  alpha = true,
  label,
  labels,
  disabled = false,
  className,
  id,
  ...rest
}: ColorPickerProps) {
  const generated = useId();
  const baseId = id ?? generated;
  const text = { ...DEFAULT_LABELS, ...labels };
  const classes = ['rgu-colorpicker', className].filter(Boolean).join(' ');
  const surfaceRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  // Held internally as HSVA (so hue is not lost even for achromatic colors). In controlled mode, follow value only when it disagrees.
  const [inner, setInner] = useState<Hsva>(() => {
    const parsed = parseHex(defaultValue ?? value ?? '#000000');
    return parsed ? rgbToHsva(parsed, 0) : ORIGIN;
  });
  const [draft, setDraft] = useState<string | null>(null);

  const parsedValue = value !== undefined ? parseHex(value) : null;
  let color = inner;
  if (parsedValue) {
    const target = rgbToHsva(parsedValue, inner.h);
    if (formatHex(inner, alpha) !== formatHex(target, alpha)) color = target;
  }
  if (!alpha && color.a !== 1) color = { ...color, a: 1 };

  const hex = formatHex(color, alpha);
  const [r, g, b] = hsvToRgb(color.h, color.s, color.v).map(Math.round) as [number, number, number];

  const commit = (next: Hsva) => {
    setInner(next);
    if (formatHex(next, alpha) !== hex) onValueChange?.(formatHex(next, alpha));
  };

  const setFromSurface = (clientX: number, clientY: number) => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    commit({
      ...color,
      s: clamp((clientX - rect.left) / rect.width, 0, 1),
      v: 1 - clamp((clientY - rect.top) / rect.height, 0, 1),
    });
  };

  const handleSurfaceKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const step = event.key.startsWith('Page') ? 0.1 : 0.01;
    let { s, v } = color;
    switch (event.key) {
      case 'ArrowRight':
        s += step;
        break;
      case 'ArrowLeft':
        s -= step;
        break;
      case 'ArrowUp':
      case 'PageUp':
        v += step;
        break;
      case 'ArrowDown':
      case 'PageDown':
        v -= step;
        break;
      case 'Home':
        s = 0;
        break;
      case 'End':
        s = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    commit({ ...color, s: clamp(s, 0, 1), v: clamp(v, 0, 1) });
  };

  const handleInput = (raw: string) => {
    setDraft(raw);
    const parsed = parseHex(raw);
    if (parsed) commit(rgbToHsva({ ...parsed, a: alpha ? parsed.a : 1 }, color.h));
  };

  const hueColor = `hsl(${color.h} 100% 50%)`;
  const labelId = `${baseId}-label`;
  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';
  const draftInvalid = draft !== null && parseHex(draft) === null;

  return (
    <div
      {...rest}
      id={baseId}
      role="group"
      aria-labelledby={hasLabel ? labelId : undefined}
      className={classes}
      data-disabled={disabled ? 'true' : undefined}
    >
      {hasLabel && (
        <span id={labelId} className="rgu-colorpicker__label">
          {label}
        </span>
      )}
      {/* The surface background changes per hue, so only the hue is passed as a custom property and CSS owns the gradient shape */}
      <div
        ref={surfaceRef}
        className="rgu-colorpicker__surface"
        style={{ '--rgu-colorpicker-hue': hueColor } as CSSProperties}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return;
          draggingRef.current = true;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          setFromSurface(event.clientX, event.clientY);
          event.currentTarget.querySelector<HTMLElement>('[role="slider"]')?.focus();
        }}
        onPointerMove={(event) => draggingRef.current && setFromSurface(event.clientX, event.clientY)}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <div
          role="slider"
          className="rgu-colorpicker__thumb rgu-colorpicker__thumb--surface"
          tabIndex={disabled ? -1 : 0}
          aria-label={text.surface}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(color.s * 100)}
          aria-valuetext={`${text.surface}: ${Math.round(color.s * 100)}%, ${Math.round(color.v * 100)}%`}
          aria-disabled={disabled ? true : undefined}
          style={{ left: `${color.s * 100}%`, top: `${(1 - color.v) * 100}%` }}
          onKeyDown={handleSurfaceKey}
        />
      </div>
      <Strip
        label={text.hue}
        max={360}
        value={color.h}
        text={`${Math.round(color.h)}°`}
        fromRatio={(ratio) => ratio * 360}
        onChange={(h) => commit({ ...color, h })}
        disabled={disabled}
        background={`linear-gradient(to right, ${HUE_STOPS})`}
        className="rgu-colorpicker__strip--hue"
      />
      {alpha && (
        <Strip
          label={text.alpha}
          max={100}
          value={color.a * 100}
          text={`${Math.round(color.a * 100)}%`}
          fromRatio={(ratio) => ratio * 100}
          onChange={(a) => commit({ ...color, a: a / 100 })}
          disabled={disabled}
          background={`linear-gradient(to right, transparent, rgb(${r} ${g} ${b}))`}
          className="rgu-colorpicker__strip--alpha"
        />
      )}
      <div className="rgu-colorpicker__row">
        <span
          className="rgu-colorpicker__preview"
          aria-hidden="true"
          style={{ backgroundColor: `rgb(${r} ${g} ${b} / ${color.a})` }}
        />
        <input
          type="text"
          className="rgu-colorpicker__input"
          aria-label={text.input}
          aria-invalid={draftInvalid ? true : undefined}
          spellCheck={false}
          disabled={disabled}
          value={draft ?? hex}
          onChange={(event) => handleInput(event.target.value)}
          onBlur={() => setDraft(null)}
        />
      </div>
    </div>
  );
}
