import type { HTMLAttributes, ReactNode } from 'react';
import { StatBar, StatusChips, hpTone } from './StatusParts';

export type StatusPanelProps = {
  name: string;
  level: number;
  /** Decoration inserted to the left of the name (Icon, etc.). */
  icon?: ReactNode;
  hp: number;
  maxHp: number;
  /** Current value of the sub-resource (like PP / MP). Shown only when maxSub is passed. */
  sub?: number;
  maxSub?: number;
  /** Label of the sub-resource. Default is "PP". */
  subLabel?: string;
  /** Label of HP. Default is "HP". */
  hpLabel?: string;
  /** Prefix of the level. Default is "Lv". */
  levelLabel?: string;
  /** Array of status labels (poison, paralysis, etc.). */
  statuses?: string[];
} & HTMLAttributes<HTMLElement>;

/** Status display for a single character. HP / sub-resource are shown with Gauge, and conditions with Chip. */
export function StatusPanel({
  name,
  level,
  icon,
  hp,
  maxHp,
  sub,
  maxSub,
  subLabel = 'PP',
  hpLabel = 'HP',
  levelLabel = 'Lv',
  statuses,
  className,
  ...rest
}: StatusPanelProps) {
  const classes = ['rgu-status-panel', className].filter(Boolean).join(' ');
  return (
    <section aria-label={`${name}のステータス`} {...rest} className={classes}>
      <header className="rgu-status-panel__head">
        {icon != null ? <span className="rgu-status-panel__icon">{icon}</span> : null}
        <span className="rgu-status-panel__name">{name}</span>
        <span className="rgu-status-panel__level">
          {levelLabel}
          {level}
        </span>
      </header>
      <StatBar label={hpLabel} current={hp} max={maxHp} tone={hpTone(hp, maxHp)} />
      {maxSub !== undefined ? <StatBar label={subLabel} current={sub ?? 0} max={maxSub} tone="normal" /> : null}
      <StatusChips statuses={statuses} />
    </section>
  );
}
