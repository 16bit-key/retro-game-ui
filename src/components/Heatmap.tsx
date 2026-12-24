import type { ReactNode, TableHTMLAttributes } from 'react';

export type HeatmapProps = {
  /** Column headings (e.g. months). */
  columns: string[];
  /** Row headings (e.g. years). */
  rows: string[];
  /** values[row][col]. null / undefined / non-numeric values become "no data" cells. */
  values: Array<Array<number | null | undefined>>;
  /** Lower bound of the shade scale. By default, the smaller of 0 and the minimum value. */
  min?: number;
  /** Upper bound of the shade scale. By default, the maximum value. */
  max?: number;
  /** Whether to show the value in each cell. Default true. */
  showValues?: boolean;
  /** Display format of the cell value. */
  formatValue?: (value: number) => ReactNode;
  caption?: ReactNode;
} & Omit<TableHTMLAttributes<HTMLTableElement>, 'children'>;

const LEVELS = 5;

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Maps a value to level 0-4. At or below the lower bound is 0, at or above the upper bound is 4. When there is no range, any present value is 4. */
function levelOf(value: number, min: number, max: number): number {
  if (max <= min) return value > min ? LEVELS - 1 : 0;
  const ratio = (value - min) / (max - min);
  if (ratio <= 0) return 0;
  return Math.min(LEVELS - 1, Math.ceil(ratio * (LEVELS - 1)));
}

/** Display-only table that renders a row x column matrix as cell shades (5 levels). */
export function Heatmap({
  columns,
  rows,
  values,
  min,
  max,
  showValues = true,
  formatValue,
  caption,
  className,
  ...rest
}: HeatmapProps) {
  const nums = values.flat().filter(isNum);
  const lo = min ?? Math.min(0, ...nums);
  const hi = max ?? (nums.length > 0 ? Math.max(...nums) : 0);
  const classes = ['rgu-heatmap', className].filter(Boolean).join(' ');
  const hasCaption = caption !== undefined && caption !== null;
  return (
    <table {...rest} className={classes}>
      {hasCaption && <caption className="rgu-heatmap__caption">{caption}</caption>}
      <thead>
        <tr>
          <td className="rgu-heatmap__corner" />
          {columns.map((col, c) => (
            <th key={c} scope="col" className="rgu-heatmap__head">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r}>
            <th scope="row" className="rgu-heatmap__head">
              {row}
            </th>
            {columns.map((col, c) => {
              const raw = values[r]?.[c];
              if (!isNum(raw)) {
                return (
                  <td key={c} className="rgu-heatmap__cell rgu-heatmap__cell--empty">
                    <span className="rgu-heatmap__value">{showValues ? '-' : null}</span>
                  </td>
                );
              }
              const level = levelOf(raw, lo, hi);
              const text = formatValue ? formatValue(raw) : raw;
              return (
                <td
                  key={c}
                  className={`rgu-heatmap__cell rgu-heatmap__cell--level-${level}`}
                  data-level={level}
                  title={`${row} ${col}: ${raw}`}
                >
                  <span className="rgu-heatmap__value">{showValues ? text : null}</span>
                  {!showValues && <span className="rgu-heatmap__sr">{`${row} ${col}: ${raw}`}</span>}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
