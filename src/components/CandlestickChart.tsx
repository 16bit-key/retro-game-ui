import { useId, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent } from 'react';

export type CandlestickDatum = {
  /** Interval names on the horizontal axis (dates, etc.). */
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

export type CandlestickLabels = {
  open: string;
  high: string;
  low: string;
  close: string;
  up: string;
  down: string;
};

export type CandlestickChartProps = {
  data: CandlestickDatum[];
  /** Index of the selected candle. Controlled mode when set (null means none selected). */
  value?: number | null;
  /** Initial selection in uncontrolled mode (default is none). */
  defaultValue?: number | null;
  /** Called when the selection changes (click, keyboard). */
  onValueChange?: (index: number) => void;
  /** Drawing width (default 320). Shrinks when the parent is narrow. */
  width?: number;
  /** Drawing height (default 160). */
  height?: number;
  /** Number of vertical-axis ticks (default 4). */
  ticks?: number;
  /** Display format of numbers (vertical-axis ticks and the value readout). */
  formatValue?: (value: number) => string;
  /** Terms used for the readout and the accessible name. */
  labels?: Partial<CandlestickLabels>;
  disabled?: boolean;
  /** Accessible name. */
  'aria-label'?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

const DEFAULT_LABELS: CandlestickLabels = {
  open: '始値',
  high: '高値',
  low: '安値',
  close: '終値',
  up: '上げ',
  down: '下げ',
};

const AXIS_WIDTH = 44;
const PAD = 8;

const isFiniteDatum = (d: CandlestickDatum) =>
  [d.open, d.high, d.low, d.close].every((n) => Number.isFinite(n));

/** Candlestick chart (SVG). Draws open, high, low, and close with a body and wicks. Colors are determined by theme tokens (--rgu-chart-*). Select a candle with the arrow keys and Home/End, and the selected values are read out. */
export function CandlestickChart({
  data,
  value,
  defaultValue = null,
  onValueChange,
  width = 320,
  height = 160,
  ticks = 4,
  formatValue = (n) => String(n),
  labels,
  disabled = false,
  className,
  onKeyDown,
  'aria-label': ariaLabel,
  ...rest
}: CandlestickChartProps) {
  const uid = useId();
  const [inner, setInner] = useState<number | null>(defaultValue);
  const controlled = value !== undefined;
  const raw = controlled ? value : inner;
  const text = { ...DEFAULT_LABELS, ...labels };

  // Invalid candles are not drawn. i is the index in the caller's data, and value, onValueChange, and key all use this index.
  const rows = data.flatMap((d, i) => (isFiniteDatum(d) ? [{ d, i }] : []));
  const count = rows.length;
  // Position of the selected candle in rows (for keyboard movement). Invalid candles and out-of-range indices count as unselected.
  const selectedPos = raw !== null ? rows.findIndex((r) => r.i === raw) : -1;
  const selected = selectedPos >= 0 ? raw : null;

  const plotW = Math.max(width - AXIS_WIDTH - PAD, 1);
  const plotH = Math.max(height - PAD * 2, 1);
  const highs = rows.map(({ d }) => Math.max(d.high, d.open, d.close));
  const lows = rows.map(({ d }) => Math.min(d.low, d.open, d.close));
  let min = count > 0 ? Math.min(...lows) : 0;
  let max = count > 0 ? Math.max(...highs) : 1;
  if (max === min) {
    max += 1;
    min -= 1;
  }
  const y = (n: number) => PAD + plotH - ((n - min) / (max - min)) * plotH;
  const step = count > 0 ? plotW / count : plotW;
  const bodyW = Math.max(step * 0.6, 1);
  const tickCount = Math.max(Math.floor(ticks), 1);
  const tickValues = Array.from({ length: tickCount + 1 }, (_, i) => min + ((max - min) * i) / tickCount);

  const optionId = (i: number) => `${uid}-c${i}`;
  const describe = (d: CandlestickDatum) =>
    `${d.label} ${d.close >= d.open ? text.up : text.down} ` +
    `${text.open} ${formatValue(d.open)} ${text.high} ${formatValue(d.high)} ` +
    `${text.low} ${formatValue(d.low)} ${text.close} ${formatValue(d.close)}`;

  // pos is the position in rows. What is notified and kept is the index in the original data.
  const select = (pos: number) => {
    if (disabled || count === 0) return;
    const next = rows[Math.min(Math.max(pos, 0), count - 1)]!.i;
    if (next === selected) return;
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = selectedPos + 1;
    else if (e.key === 'ArrowLeft') next = selectedPos < 0 ? 0 : selectedPos - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    if (next === null) return;
    e.preventDefault();
    select(next);
  };

  const classes = ['rgu-candlestick', disabled && 'rgu-candlestick--disabled', className].filter(Boolean).join(' ');
  const picked = selectedPos >= 0 ? rows[selectedPos]!.d : null;

  return (
    <div {...rest} className={classes}>
      <div
        role="listbox"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        aria-disabled={disabled || undefined}
        aria-activedescendant={selected !== null ? optionId(selected) : undefined}
        tabIndex={disabled ? -1 : 0}
        className="rgu-candlestick__plot"
        onKeyDown={handleKeyDown}
      >
        <svg
          className="rgu-candlestick__svg"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
          focusable="false"
        >
          {tickValues.map((t) => (
            <g key={t}>
              <line className="rgu-candlestick__grid" x1={AXIS_WIDTH} x2={width - PAD} y1={y(t)} y2={y(t)} />
              <text className="rgu-candlestick__tick" x={AXIS_WIDTH - 4} y={y(t)} textAnchor="end" dominantBaseline="middle">
                {formatValue(t)}
              </text>
            </g>
          ))}
          {rows.map(({ d, i }, pos) => {
            const cx = AXIS_WIDTH + step * pos + step / 2;
            const up = d.close >= d.open;
            const top = y(Math.max(d.open, d.close));
            const bodyH = Math.max(y(Math.min(d.open, d.close)) - top, 1);
            return (
              <g
                key={i}
                className={[
                  'rgu-candlestick__candle',
                  up ? 'rgu-candlestick__candle--up' : 'rgu-candlestick__candle--down',
                  i === selected && 'rgu-candlestick__candle--selected',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => select(pos)}
              >
                <rect className="rgu-candlestick__hit" x={cx - step / 2} y={PAD} width={step} height={plotH} />
                <line className="rgu-candlestick__wick" x1={cx} x2={cx} y1={y(d.high)} y2={y(d.low)} />
                <rect className="rgu-candlestick__body" x={cx - bodyW / 2} y={top} width={bodyW} height={bodyH} />
              </g>
            );
          })}
        </svg>
        {/* For assistive technology: exposes each candle as an option (the visual is on the SVG side). */}
        <ul className="rgu-candlestick__options" role="presentation">
          {rows.map(({ d, i }, pos) => (
            <li key={i} id={optionId(i)} role="option" aria-selected={i === selected} onClick={() => select(pos)}>
              {describe(d)}
            </li>
          ))}
        </ul>
      </div>
      <div className="rgu-candlestick__readout" aria-live="polite">
        {picked ? describe(picked) : null}
      </div>
    </div>
  );
}
