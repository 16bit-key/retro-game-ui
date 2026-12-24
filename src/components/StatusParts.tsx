// @internal-module Small parts shared by StatusPanel and PartyList (not exported from src/index.ts).
import type { ReactNode } from 'react';
import { Chip } from './Chip';
import { Gauge } from './Gauge';
import type { GaugeTone } from './Gauge';

/** Decides the tone from the HP ratio (internal; shared by StatusPanel and PartyList). Above 50% = normal, above 25% = warning, 25% or below = danger. */
export function hpTone(current: number, max: number): GaugeTone {
  if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(current)) return 'danger';
  const ratio = Math.min(Math.max(current, 0), max) / max;
  if (ratio > 0.5) return 'normal';
  if (ratio > 0.25) return 'warning';
  return 'danger';
}

/** Current value clamped to 0..max for display (keeps the bar and the numeric readout consistent). */
export function clampValue(current: number, max: number): number {
  if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(current)) return 0;
  return Math.min(Math.max(current, 0), max);
}

/** Bar plus a "current / max" numeric readout (internal). */
export function StatBar({
  label,
  current,
  max,
  tone,
  compact = false,
}: {
  label: ReactNode;
  current: number;
  max: number;
  tone: GaugeTone;
  compact?: boolean;
}) {
  const now = clampValue(current, max);
  const maxText = Number.isFinite(max) && max > 0 ? max : 0;
  const classes = ['rgu-stat-bar', compact ? 'rgu-stat-bar--compact' : null].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      <Gauge value={now} max={maxText} tone={tone} label={label} className="rgu-stat-bar__gauge" />
      <span className="rgu-stat-bar__value">
        {now} / {maxText}
      </span>
    </div>
  );
}

/** Group of status chips (internal). Display only (not selectable). */
export function StatusChips({ statuses }: { statuses?: string[] }) {
  if (!statuses || statuses.length === 0) return null;
  return (
    <span className="rgu-status-chips">
      {statuses.map((s, i) => (
        <Chip key={`${s}-${i}`}>{s}</Chip>
      ))}
    </span>
  );
}
