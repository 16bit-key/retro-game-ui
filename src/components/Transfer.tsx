import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Checkbox } from './Checkbox';

export type TransferOption = { value: string; label: ReactNode; disabled?: boolean };

export type TransferProps = {
  options: TransferOption[];
  /** When given, controlled mode. Array of values of the items in the right list (the destination); the consumer owns it. */
  value?: string[];
  /** Initial value in uncontrolled mode (items in the right list). */
  defaultValue?: string[];
  /** Called with the next values (in the order of options) when the move buttons change the right list's contents. */
  onValueChange?: (value: string[]) => void;
  /** Headings of the left and right lists. */
  titles?: { source: ReactNode; target: ReactNode };
  /** Names (accessible names) of the move buttons. toTarget moves right, toSource moves left. */
  buttonLabels?: { toTarget: string; toSource: string };
  /** Disable the whole component. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

const DEFAULT_TITLES = { source: '候補', target: '選択済み' };
const DEFAULT_BUTTON_LABELS = { toTarget: '選んだ項目を右へ移す', toSource: '選んだ項目を左へ戻す' };

/**
 * Component that moves items between two lists (role=group). Items in each list are picked with checkboxes and moved in bulk with the buttons in the middle.
 * The checkbox in each list's heading row selects all of that list (indeterminate when only some are selected).
 */
export function Transfer({
  options,
  value,
  defaultValue = [],
  onValueChange,
  titles = DEFAULT_TITLES,
  buttonLabels = DEFAULT_BUTTON_LABELS,
  disabled = false,
  className,
  ...rest
}: TransferProps) {
  const [inner, setInner] = useState<string[]>(defaultValue);
  const [checked, setChecked] = useState<string[]>([]);
  const targetValues = value !== undefined ? value : inner;
  const classes = ['rgu-transfer', className].filter(Boolean).join(' ');

  const source = options.filter((o) => !targetValues.includes(o.value));
  const target = options.filter((o) => targetValues.includes(o.value));
  const isChecked = (o: TransferOption) => checked.includes(o.value);
  const movable = (list: TransferOption[]) => list.filter((o) => !o.disabled && isChecked(o));

  const toggle = (option: TransferOption, on: boolean) =>
    setChecked((prev) => (on ? [...prev, option.value] : prev.filter((v) => v !== option.value)));

  const toggleAll = (list: TransferOption[], on: boolean) => {
    const values = list.filter((o) => !o.disabled).map((o) => o.value);
    setChecked((prev) => {
      const rest = prev.filter((v) => !values.includes(v));
      return on ? [...rest, ...values] : rest;
    });
  };

  const move = (from: TransferOption[], toTarget: boolean) => {
    const moving = movable(from).map((o) => o.value);
    if (moving.length === 0) return;
    const nextSet = toTarget ? [...targetValues, ...moving] : targetValues.filter((v) => !moving.includes(v));
    const next = options.filter((o) => nextSet.includes(o.value)).map((o) => o.value);
    if (value === undefined) setInner(next);
    setChecked((prev) => prev.filter((v) => !moving.includes(v)));
    onValueChange?.(next);
  };

  const renderList = (list: TransferOption[], title: ReactNode, kind: 'source' | 'target') => {
    const enabledItems = list.filter((o) => !o.disabled);
    const checkedCount = enabledItems.filter(isChecked).length;
    const all = enabledItems.length > 0 && checkedCount === enabledItems.length;
    return (
      <div className={`rgu-transfer__list rgu-transfer__list--${kind}`}>
        <div className="rgu-transfer__head">
          <Checkbox
            label={title}
            checked={all}
            indeterminate={checkedCount > 0 && !all}
            disabled={disabled || enabledItems.length === 0}
            onChange={(e) => toggleAll(list, e.target.checked)}
          />
          <span className="rgu-transfer__count">{`${checkedCount}/${list.length}`}</span>
        </div>
        <ul className="rgu-transfer__items">
          {list.map((option) => (
            <li key={option.value} className="rgu-transfer__item">
              <Checkbox
                label={option.label}
                checked={isChecked(option)}
                disabled={disabled || option.disabled}
                onChange={(e) => toggle(option, e.target.checked)}
              />
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div role="group" {...rest} className={classes}>
      {renderList(source, titles.source, 'source')}
      <div className="rgu-transfer__actions">
        <button
          type="button"
          className="rgu-transfer__move rgu-transfer__move--to-target"
          aria-label={buttonLabels.toTarget}
          disabled={disabled || movable(source).length === 0}
          onClick={() => move(source, true)}
        />
        <button
          type="button"
          className="rgu-transfer__move rgu-transfer__move--to-source"
          aria-label={buttonLabels.toSource}
          disabled={disabled || movable(target).length === 0}
          onClick={() => move(target, false)}
        />
      </div>
      {renderList(target, titles.target, 'target')}
    </div>
  );
}
