import { useId, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { StatBar, StatusChips, hpTone } from './StatusParts';

export type PartyMember = {
  value: string;
  name: string;
  level: number;
  /** Decoration inserted to the left of the name (Icon, etc.). */
  icon?: ReactNode;
  hp: number;
  maxHp: number;
  /** Array of status labels (poison, paralysis, etc.). */
  statuses?: string[];
  disabled?: boolean;
};

export type PartyListProps = {
  members: PartyMember[];
  /** When set, controlled mode (the consumer owns the selection). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selection moves (arrow keys, click). */
  onValueChange?: (value: string) => void;
  /** Called when confirmed (Enter / Space, click). */
  onSelect?: (value: string) => void;
  /** Label for HP. Default is "HP". */
  hpLabel?: string;
  /** Prefix for the level. Default is "Lv". */
  levelLabel?: string;
} & Omit<HTMLAttributes<HTMLUListElement>, 'onSelect' | 'defaultValue'>;

/** A list of multiple members. Each row lays out an icon, name, level, HP mini-bar, and status, and can be selected with a cursor. */
export function PartyList({
  members,
  value,
  defaultValue,
  onValueChange,
  onSelect,
  hpLabel = 'HP',
  levelLabel = 'Lv',
  className,
  onKeyDown,
  tabIndex = 0,
  ...rest
}: PartyListProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;
  const classes = ['rgu-party-list', className].filter(Boolean).join(' ');

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  // Skip disabled rows. Stops at the ends (does not loop).
  const move = (step: 1 | -1) => {
    const from = members.findIndex((m) => m.value === current);
    const start = from === -1 ? (step === 1 ? 0 : members.length - 1) : from + step;
    for (let i = start; i >= 0 && i < members.length; i += step) {
      const m = members[i];
      if (m && !m.disabled) {
        if (m.value !== current) change(m.value);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const m = members.find((it) => it.value === current);
      if (m && !m.disabled) onSelect?.(m.value);
    }
  };

  const activeIndex = members.findIndex((m) => m.value === current);

  return (
    <ul
      {...rest}
      role="listbox"
      tabIndex={tabIndex}
      aria-activedescendant={activeIndex >= 0 ? `${baseId}-${activeIndex}` : undefined}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {members.map((m, index) => (
        <li
          key={m.value}
          id={`${baseId}-${index}`}
          role="option"
          aria-selected={m.value === current}
          aria-disabled={m.disabled ? true : undefined}
          className="rgu-party-list__row"
          onClick={() => {
            if (m.disabled) return;
            change(m.value);
            onSelect?.(m.value);
          }}
        >
          {m.icon != null ? <span className="rgu-party-list__icon">{m.icon}</span> : null}
          <span className="rgu-party-list__name">{m.name}</span>
          <span className="rgu-party-list__level">
            {levelLabel}
            {m.level}
          </span>
          <span className="rgu-party-list__hp">
            <StatBar label={hpLabel} current={m.hp} max={m.maxHp} tone={hpTone(m.hp, m.maxHp)} compact />
          </span>
          <StatusChips statuses={m.statuses} />
        </li>
      ))}
    </ul>
  );
}
