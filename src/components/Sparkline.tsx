import type { SVGAttributes } from 'react';

export interface SparklineProps extends Omit<SVGAttributes<SVGSVGElement>, 'values' | 'viewBox' | 'children'> {
  /** Sequence of numbers to draw. Non-finite values are ignored. */
  values: number[];
  /** Fills below the line. */
  area?: boolean;
}

const WIDTH = 100;
const HEIGHT = 30;

/** Draws a line (and optionally an area) from a number array. Has no axes or ticks. Size is set by CSS. */
export function Sparkline({
  values,
  area = false,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: SparklineProps) {
  const data = values.filter((v) => Number.isFinite(v));
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min;
  const x = (i: number) => (data.length === 1 ? WIDTH / 2 : (i / (data.length - 1)) * WIDTH);
  // When all values are the same, draw a horizontal line at the center
  const y = (v: number) => (span === 0 ? HEIGHT / 2 : HEIGHT - ((v - min) / span) * HEIGHT);
  const points = data.map((v, i) => `${x(i)},${y(v)}`);
  const labelled = ariaLabel !== undefined || labelledBy !== undefined;
  const classes = ['rgu-sparkline', className].filter(Boolean).join(' ');

  return (
    <svg
      {...rest}
      className={classes}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      role={labelled ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-hidden={labelled ? undefined : true}
    >
      {area && data.length > 1 && (
        <polygon
          className="rgu-sparkline__area"
          points={`${x(0)},${HEIGHT} ${points.join(' ')} ${x(data.length - 1)},${HEIGHT}`}
        />
      )}
      {data.length > 1 && <polyline className="rgu-sparkline__line" points={points.join(' ')} />}
      {data.length === 1 && <circle className="rgu-sparkline__dot" cx={x(0)} cy={y(data[0]!)} r="1" />}
    </svg>
  );
}
