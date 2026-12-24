import { useId, useState } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type TimeGridTone = 'default' | 'accent' | 'success' | 'warning' | 'danger';
export type TimeGridView = 'day' | 'week' | 'resource';

export type TimeGridColumn = {
  key: string;
  /** Column heading (date, resource name, etc.). */
  label: ReactNode;
  /** Supplementary heading text (weekday, count, etc.). */
  sublabel?: ReactNode;
};

export type TimeGridEvent = {
  id: string;
  /** Key of the column to place it in. */
  column: string;
  /** Start and end (minutes from 0:00). Values before the start offset are treated as the next day (+1440). */
  start: number;
  end: number;
  label: ReactNode;
  /** Short information shown under the label (count, etc.). */
  info?: ReactNode;
  tone?: TimeGridTone;
};

export type TimeGridProps = {
  columns: TimeGridColumn[];
  events?: TimeGridEvent[];
  /**
   * Display mode. day: a single column only (the `dayColumn` column) / week: all columns packed side by side as days /
   * resource: all columns laid out wider as resource columns.
   */
  view?: TimeGridView;
  /** Key of the column shown with view="day". If unspecified or absent, the first column. */
  dayColumn?: string;
  /** Pixels per minute (the base density). */
  pxPerMinute?: number;
  /** List of zoom-level multipliers. The actual density is pxPerMinute × multiplier. */
  zoomLevels?: number[];
  /** When set, controlled mode (index of the zoom level). */
  zoom?: number;
  /** Initial zoom level in uncontrolled mode (index). If unspecified, the level closest to 1×. */
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** Display of the zoom controls. Not shown if there are fewer than 2 levels. */
  showZoomControl?: boolean;
  /** Start offset of the day (minutes from 0:00. e.g. 300 starts at 05:00). */
  dayStart?: number;
  /** Length to display (minutes). Default 1440. */
  dayLength?: number;
  onEventClick?: (event: TimeGridEvent) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onClick'>;

const DEFAULT_ZOOM_LEVELS = [0.5, 1, 2];

const pad = (n: number) => String(n).padStart(2, '0');
const formatTime = (minutes: number) => `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;

/** Times before the start offset are moved to the next-day side. */
const normalize = (minutes: number, dayStart: number) => (minutes < dayStart ? minutes + 1440 : minutes);

/** An end time exactly equal to the start offset is also treated as the next-day side (e.g. starting at 05:00 and ending at 05:00 = the end of the next day). */
const normalizeEnd = (minutes: number, dayStart: number) => (minutes <= dayStart ? minutes + 1440 : minutes);

type Placed = { event: TimeGridEvent; start: number; end: number; lane: number; lanes: number };

/** Lays out overlapping events side by side (the number of lanes is decided per cluster of overlaps). */
function layout(events: TimeGridEvent[], dayStart: number, dayEnd: number): Placed[] {
  const items = events
    .filter((event) => event.end !== event.start)
    .map((event) => {
      const start = normalize(event.start, dayStart);
      const end = normalizeEnd(event.end, dayStart);
      return { event, start: Math.max(start, dayStart), end: Math.min(end, dayEnd) };
    })
    .filter((item) => item.end > item.start)
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const placed: Placed[] = [];
  let cluster: Placed[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -Infinity;
  const flush = () => {
    for (const p of cluster) p.lanes = laneEnds.length;
    placed.push(...cluster);
    cluster = [];
    laneEnds = [];
  };
  for (const item of items) {
    if (item.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(item.end);
    } else {
      laneEnds[lane] = item.end;
    }
    cluster.push({ ...item, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, item.end);
  }
  flush();
  return placed;
}

/** Time-axis grid (vertical = time, columns = resources or days). Density, start offset, and zoom levels can be swapped through props. */
export function TimeGrid({
  columns,
  events = [],
  view = 'resource',
  dayColumn,
  pxPerMinute = 1,
  zoomLevels = DEFAULT_ZOOM_LEVELS,
  zoom,
  defaultZoom,
  onZoomChange,
  showZoomControl = true,
  dayStart = 0,
  dayLength = 1440,
  onEventClick,
  className,
  style,
  ...rest
}: TimeGridProps) {
  const baseId = useId();
  const levels = zoomLevels.length > 0 ? zoomLevels : [1];
  const [innerZoom, setInnerZoom] = useState<number | undefined>(defaultZoom);
  const nearestOne = levels.reduce((best, v, i) => (Math.abs(v - 1) < Math.abs(levels[best]! - 1) ? i : best), 0);
  const requested = zoom !== undefined ? zoom : (innerZoom ?? nearestOne);
  const zoomIndex = Math.min(Math.max(Math.round(requested), 0), levels.length - 1);
  const scale = pxPerMinute * levels[zoomIndex]!;

  const changeZoom = (next: number) => {
    if (next < 0 || next > levels.length - 1 || next === zoomIndex) return;
    if (zoom === undefined) setInnerZoom(next);
    onZoomChange?.(next);
  };

  const dayEnd = dayStart + dayLength;
  const shown =
    view === 'day' ? columns.filter((c) => c.key === dayColumn).concat(columns).slice(0, 1) : columns;

  const firstHour = Math.ceil(dayStart / 60);
  const hours: number[] = [];
  for (let m = firstHour * 60; m < dayEnd; m += 60) hours.push(m);

  const bodyHeight = dayLength * scale;
  const classes = ['rgu-timegrid', `rgu-timegrid--${view}`, className].filter(Boolean).join(' ');
  const rootStyle = { ...style, '--rgu-timegrid-cols': shown.length } as CSSProperties;

  return (
    <div {...rest} className={classes} style={rootStyle} data-view={view}>
      {showZoomControl && levels.length > 1 && (
        <div className="rgu-timegrid__toolbar" role="group" aria-label="ズーム">
          <button
            type="button"
            className="rgu-timegrid__zoom"
            aria-label="ズームアウト"
            disabled={zoomIndex <= 0}
            onClick={() => changeZoom(zoomIndex - 1)}
          >
            −
          </button>
          <span className="rgu-timegrid__zoom-level" aria-live="polite">
            ×{levels[zoomIndex]}
          </span>
          <button
            type="button"
            className="rgu-timegrid__zoom"
            aria-label="ズームイン"
            disabled={zoomIndex >= levels.length - 1}
            onClick={() => changeZoom(zoomIndex + 1)}
          >
            ＋
          </button>
        </div>
      )}
      <div className="rgu-timegrid__scroller">
        <div className="rgu-timegrid__head">
          <div className="rgu-timegrid__corner" />
          {shown.map((col) => (
            <div key={col.key} className="rgu-timegrid__colhead">
              <span className="rgu-timegrid__colhead-label">{col.label}</span>
              {col.sublabel !== undefined && <span className="rgu-timegrid__colhead-sub">{col.sublabel}</span>}
            </div>
          ))}
        </div>
        <div className="rgu-timegrid__body" style={{ height: bodyHeight }}>
          <div className="rgu-timegrid__axis" aria-hidden="true">
            {hours.map((m) => (
              <span key={m} className="rgu-timegrid__tick" style={{ top: (m - dayStart) * scale }}>
                {formatTime(m)}
              </span>
            ))}
          </div>
          {shown.map((col) => {
            const placed = layout(
              events.filter((e) => e.column === col.key),
              dayStart,
              dayEnd,
            );
            return (
              <div
                key={col.key}
                role="group"
                aria-labelledby={`${baseId}-${col.key}`}
                className="rgu-timegrid__column"
              >
                <span id={`${baseId}-${col.key}`} className="rgu-timegrid__sr">
                  {col.label}
                </span>
                {hours.map((m) => (
                  <span key={m} className="rgu-timegrid__line" style={{ top: (m - dayStart) * scale }} />
                ))}
                {placed.map(({ event, start, end, lane, lanes }) => {
                  const tone = event.tone ?? 'default';
                  return (
                    <button
                      key={event.id}
                      type="button"
                      className={`rgu-timegrid__event rgu-timegrid__event--${tone}`}
                      data-tone={tone}
                      style={{
                        top: (start - dayStart) * scale,
                        height: (end - start) * scale,
                        left: `${(lane / lanes) * 100}%`,
                        width: `${100 / lanes}%`,
                      }}
                      title={`${formatTime(start)}–${formatTime(end)}`}
                      onClick={() => onEventClick?.(event)}
                    >
                      <span className="rgu-timegrid__event-label">{event.label}</span>
                      {event.info !== undefined && <span className="rgu-timegrid__event-info">{event.info}</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
