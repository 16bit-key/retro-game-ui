import { useId, useState } from 'react';
import type { CSSProperties, FocusEvent, KeyboardEvent, ReactNode } from 'react';

export type TreeSelectNode = {
  value: string;
  label: string;
  disabled?: boolean;
  /** Child items. If present, this is a branch (can be expanded and collapsed). */
  children?: TreeSelectNode[];
};

type Base = {
  label?: ReactNode;
  nodes: TreeSelectNode[];
  /** Shown when nothing is selected. */
  placeholder?: ReactNode;
  /** Values of the branches to open initially. Ancestors of the selected item always start open. */
  defaultExpanded?: string[];
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

type Single = {
  multiple?: false;
  /** When given, controlled mode (the selected value. Empty string for none). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

type Multiple = {
  /** Enable multiple selection. The panel does not close after choosing. */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export type TreeSelectProps = Base & (Single | Multiple);

type Row = { node: TreeSelectNode; level: number; parent?: string; branch: boolean; expanded: boolean };

const EMPTY: string[] = [];
const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Ancestors (from the root side) up to the item that has the value. null if not found. */
function ancestorsOf(nodes: TreeSelectNode[], target: string, trail: string[] = []): string[] | null {
  for (const node of nodes) {
    if (node.value === target) return trail;
    const hit = node.children ? ancestorsOf(node.children, target, [...trail, node.value]) : null;
    if (hit) return hit;
  }
  return null;
}

function findNode(nodes: TreeSelectNode[], target: string): TreeSelectNode | undefined {
  for (const node of nodes) {
    if (node.value === target) return node;
    const hit = node.children ? findNode(node.children, target) : undefined;
    if (hit) return hit;
  }
  return undefined;
}

/** Input that picks one item (multiple if `multiple`) from a tree-shaped dropdown. Branches can be expanded and collapsed. */
export function TreeSelect(props: TreeSelectProps) {
  const { label, nodes, placeholder = '選んでください', defaultExpanded = EMPTY, disabled, id, className } = props;
  const aria = { 'aria-label': props['aria-label'], 'aria-labelledby': props['aria-labelledby'] };
  const generated = useId();
  const fieldId = id ?? generated;
  const multiple = props.multiple === true;

  // Internally always handled as an array (single selection has 0 or 1 entries)
  const toList = (v: string | string[] | undefined): string[] =>
    Array.isArray(v) ? v : v === undefined || v === '' ? EMPTY : [v];
  const [inner, setInner] = useState(() => toList(props.defaultValue));
  const current = props.value !== undefined ? toList(props.value) : inner;

  const [expanded, setExpanded] = useState<string[]>(() => {
    const set = new Set(defaultExpanded);
    for (const v of toList(props.value ?? props.defaultValue)) {
      for (const a of ancestorsOf(nodes, v) ?? []) set.add(a);
    }
    return [...set];
  });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Flatten the visible rows from top to bottom
  const rows: Row[] = [];
  const collect = (list: TreeSelectNode[], level: number, parent?: string) => {
    for (const node of list) {
      const branch = !!node.children && node.children.length > 0;
      const isExpanded = branch && expanded.includes(node.value);
      rows.push({ node, level, parent, branch, expanded: isExpanded });
      if (isExpanded) collect(node.children!, level + 1, node.value);
    }
  };
  collect(nodes, 0);
  const activeIndex = rows.findIndex((r) => r.node.value === active);

  const commit = (next: string[]) => {
    if (props.value === undefined) setInner(next);
    if (props.multiple === true) props.onValueChange?.(next);
    else props.onValueChange?.(next[0] ?? '');
  };

  const close = () => {
    setOpen(false);
    setActive(null);
  };

  const openPanel = () => {
    if (disabled) return;
    const selectedRow = rows.find((r) => current.includes(r.node.value) && !r.node.disabled);
    setActive(selectedRow?.node.value ?? rows.find((r) => !r.node.disabled)?.node.value ?? null);
    setOpen(true);
  };

  const toggleExpand = (value: string) =>
    setExpanded((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));

  const select = (node: TreeSelectNode) => {
    if (node.disabled) return;
    if (multiple) {
      commit(current.includes(node.value) ? current.filter((v) => v !== node.value) : [...current, node.value]);
    } else {
      commit([node.value]);
      close();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openPanel();
      }
      return;
    }
    const row = activeIndex >= 0 ? rows[activeIndex] : undefined;
    const step = (dir: 1 | -1) => {
      const from = activeIndex === -1 ? (dir === 1 ? -1 : rows.length) : activeIndex;
      for (let i = from + dir; i >= 0 && i < rows.length; i += dir) {
        if (!rows[i]!.node.disabled) {
          setActive(rows[i]!.node.value);
          return;
        }
      }
    };
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        step(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        step(-1);
        break;
      case 'Home':
      case 'End': {
        event.preventDefault();
        const list = event.key === 'Home' ? rows : [...rows].reverse();
        const hit = list.find((r) => !r.node.disabled);
        if (hit) setActive(hit.node.value);
        break;
      }
      case 'ArrowRight':
        event.preventDefault();
        if (row?.branch) {
          if (!row.expanded) toggleExpand(row.node.value);
          else {
            const child = rows[activeIndex + 1];
            if (child && !child.node.disabled) setActive(child.node.value);
          }
        }
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (row?.branch && row.expanded) toggleExpand(row.node.value);
        else if (row?.parent !== undefined) setActive(row.parent);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (row) select(row.node);
        break;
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

  const itemId = (value: string) => `${fieldId}-node-${value}`;
  const text = current
    .map((v) => findNode(nodes, v)?.label ?? v)
    .join('、');
  const classes = ['rgu-picker', 'rgu-treeselect', className].filter(Boolean).join(' ');

  const renderList = (list: TreeSelectNode[], level: number): ReactNode =>
    list.map((node) => {
      const branch = !!node.children && node.children.length > 0;
      const isExpanded = branch && expanded.includes(node.value);
      return (
        <li
          key={node.value}
          id={itemId(node.value)}
          role="treeitem"
          aria-level={level + 1}
          aria-selected={current.includes(node.value)}
          aria-expanded={branch ? isExpanded : undefined}
          aria-disabled={node.disabled ? true : undefined}
          data-active={active === node.value ? '' : undefined}
          className="rgu-treeselect__item"
        >
          <div
            className="rgu-treeselect__row"
            style={{ '--rgu-treeselect-level': level } as CSSProperties}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => {
              if (!node.disabled) setActive(node.value);
            }}
            onClick={() => select(node)}
          >
            <span
              className="rgu-treeselect__toggle"
              aria-hidden="true"
              onClick={(event) => {
                if (!branch || node.disabled) return;
                event.stopPropagation();
                toggleExpand(node.value);
              }}
            />
            <span className="rgu-treeselect__text">{node.label}</span>
          </div>
          {isExpanded && (
            <ul role="group" className="rgu-treeselect__group">
              {renderList(node.children!, level + 1)}
            </ul>
          )}
        </li>
      );
    });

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
        aria-haspopup="tree"
        aria-expanded={open}
        aria-controls={open ? `${fieldId}-tree` : undefined}
        aria-activedescendant={open && active !== null ? itemId(active) : undefined}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={handleKeyDown}
        // In some environments Space fires click on keyup, which would immediately undo the toggle done on keydown; prevent that
        onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
      >
        <span className="rgu-picker__value" data-placeholder={text === '' ? '' : undefined}>
          {text === '' ? placeholder : text}
        </span>
      </button>
      {open && (
        <div className="rgu-picker__panel rgu-treeselect__panel">
          <ul id={`${fieldId}-tree`} role="tree" aria-multiselectable={multiple ? true : undefined} className="rgu-treeselect__tree">
            {renderList(nodes, 0)}
          </ul>
        </div>
      )}
    </div>
  );
}
