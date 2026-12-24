import { useId, useState } from 'react';
import type { FocusEvent, KeyboardEvent, ReactNode } from 'react';

export type CascaderOption = {
  value: string;
  label: string;
  disabled?: boolean;
  /** Items of the next level. A branch if present, a leaf if absent (only a leaf commits the selection). */
  children?: CascaderOption[];
};

export type CascaderProps = {
  label?: ReactNode;
  options: CascaderOption[];
  /** When set, controlled mode (the sequence of values from root to leaf; empty array when nothing is selected). */
  value?: string[];
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string[];
  /** Called when a leaf is chosen and committed. */
  onValueChange?: (value: string[]) => void;
  /** Display when nothing is selected. */
  placeholder?: ReactNode;
  /** Separator used when showing the selected path. */
  separator?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

const EMPTY: string[] = [];
const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Follows the items matching the path (the sequence of values) from the root. If it breaks off midway, stops there. */
function walk(options: CascaderOption[], path: string[]): CascaderOption[] {
  const found: CascaderOption[] = [];
  let level = options;
  for (const v of path) {
    const item = level.find((o) => o.value === v);
    if (!item) break;
    found.push(item);
    level = item.children ?? [];
  }
  return found;
}

const firstEnabled = (list: CascaderOption[]) => list.find((o) => !o.disabled);

/** An input field that selects by walking hierarchical data through levels (columns). Hover or click opens the next level, and a leaf commits. */
export function Cascader({
  label,
  options,
  value,
  defaultValue = EMPTY,
  onValueChange,
  placeholder = '選んでください',
  separator = ' / ',
  disabled,
  id,
  className,
  ...aria
}: CascaderProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const [open, setOpen] = useState(false);
  // Highlighted path. The last element is the highlighted item, and the open branch of each level is also determined from it.
  const [trail, setTrail] = useState<string[]>([]);

  const trailItems = walk(options, trail);
  const selectedItems = walk(options, current);
  // Levels to show: the root level, and the child levels of the branches on the highlighted path
  const columns: CascaderOption[][] = [options];
  for (const item of trailItems) {
    if (item.children && item.children.length > 0) columns.push(item.children);
  }
  const activeItem = trailItems[trailItems.length - 1];
  const optionId = (path: string[]) => `${fieldId}-opt-${path.join('--')}`;

  /** Opens from the selected path. When nothing is selected, highlights the first item only if opened with the keyboard. */
  const openPanel = (byKeyboard = false) => {
    if (disabled) return;
    const start = selectedItems.map((o) => o.value);
    if (start.length === 0 && byKeyboard) {
      const first = firstEnabled(options);
      if (first) start.push(first.value);
    }
    setTrail(start);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setTrail([]);
  };

  const confirm = (path: string[]) => {
    if (value === undefined) setInner(path);
    onValueChange?.(path);
    close();
  };

  /** Highlights an item in level column (shared by hover, click, and keyboard). */
  const highlight = (column: number, item: CascaderOption) => {
    if (item.disabled) return;
    setTrail((prev) => [...prev.slice(0, column), item.value]);
  };

  const activate = (column: number, item: CascaderOption) => {
    if (item.disabled) return;
    const path = [...trail.slice(0, column), item.value];
    if (item.children && item.children.length > 0) setTrail(path);
    else confirm(path);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openPanel(true);
      }
      return;
    }
    const column = trail.length - 1;
    const siblings = columns[column] ?? options;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const from = activeItem ? siblings.indexOf(activeItem) : step === 1 ? -1 : siblings.length;
        for (let i = from + step; i >= 0 && i < siblings.length; i += step) {
          if (!siblings[i]!.disabled) {
            highlight(column < 0 ? 0 : column, siblings[i]!);
            break;
          }
        }
        break;
      }
      case 'ArrowRight': {
        event.preventDefault();
        const child = activeItem?.children ? firstEnabled(activeItem.children) : undefined;
        if (child) setTrail([...trail, child.value]);
        break;
      }
      case 'ArrowLeft':
        event.preventDefault();
        if (trail.length > 1) setTrail(trail.slice(0, -1));
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!activeItem) break;
        if (activeItem.children && activeItem.children.length > 0) {
          const child = firstEnabled(activeItem.children);
          if (child) setTrail([...trail, child.value]);
        } else {
          confirm(trail);
        }
        break;
      }
      case 'Escape':
        event.preventDefault();
        close();
        break;
      default:
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    close();
  };

  const classes = ['rgu-picker', 'rgu-cascader', className].filter(Boolean).join(' ');
  const text = selectedItems.length > 0 ? selectedItems.map((o) => o.label).join(separator) : undefined;
  const activeId = open && trail.length > 0 ? optionId(trail) : undefined;

  return (
    <div className={classes} onBlur={handleBlur}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-picker__label">
          {label}
        </label>
      )}
      <button
        {...aria}
        id={fieldId}
        type="button"
        role="combobox"
        className="rgu-picker__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${fieldId}-panel` : undefined}
        aria-activedescendant={activeId}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={handleKeyDown}
        // In some environments Space fires click on keyup, so this prevents it from undoing a toggle done on keydown right away
        onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
      >
        <span className="rgu-picker__value" data-placeholder={text === undefined ? '' : undefined}>
          {text ?? placeholder}
        </span>
      </button>
      {open && (
        <div id={`${fieldId}-panel`} className="rgu-picker__panel rgu-cascader__panel">
          {columns.map((items, column) => (
            <ul key={column} role="listbox" className="rgu-cascader__column">
              {items.map((item) => {
                const path = [...trail.slice(0, column), item.value];
                const isBranch = !!item.children && item.children.length > 0;
                return (
                  <li
                    key={item.value}
                    id={optionId(path)}
                    role="option"
                    aria-selected={path.length <= current.length && path.every((v, i) => current[i] === v)}
                    aria-disabled={item.disabled ? true : undefined}
                    aria-haspopup={isBranch ? 'listbox' : undefined}
                    aria-expanded={isBranch ? trail[column] === item.value : undefined}
                    data-active={trail[column] === item.value ? '' : undefined}
                    className="rgu-picker__item rgu-cascader__item"
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => highlight(column, item)}
                    onClick={() => activate(column, item)}
                  >
                    {item.label}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      )}
    </div>
  );
}
