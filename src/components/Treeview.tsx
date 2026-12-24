import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';

export type TreeviewNode = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Child items. If present, this item is a branch (expandable and collapsible). */
  children?: TreeviewNode[];
};

export interface TreeviewProps {
  nodes: TreeviewNode[];
  /** When given, selection becomes controlled (the selected value; empty string for none). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** When given, expansion becomes controlled (the values of the open branches). */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

type Row = { node: TreeviewNode; level: number; parent?: string; branch: boolean; expanded: boolean };

const EMPTY: string[] = [];

/** Expandable and collapsible display of hierarchical data. Arrow keys move and open/close; one item can be selected. */
export function Treeview({
  nodes,
  value,
  defaultValue = '',
  onValueChange,
  expanded: expandedProp,
  defaultExpanded = EMPTY,
  onExpandedChange,
  className,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: TreeviewProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const [focused, setFocused] = useState<string | null>(null);
  const items = useRef(new Map<string, HTMLLIElement>());
  const base = useId();
  // Bind each item's name only to its own row's text, so a branch's name does not include its children's text
  const textId = (v: string) => `${base}-${encodeURIComponent(v)}`;

  const selected = value !== undefined ? value : innerValue;
  const expanded = expandedProp ?? innerExpanded;

  // Flatten the visible rows from top to bottom
  const rows: Row[] = [];
  const collect = (list: TreeviewNode[], level: number, parent?: string) => {
    for (const node of list) {
      const branch = !!node.children && node.children.length > 0;
      const isExpanded = branch && expanded.includes(node.value);
      rows.push({ node, level, parent, branch, expanded: isExpanded });
      if (isExpanded) collect(node.children!, level + 1, node.value);
    }
  };
  collect(nodes, 0);

  // The single Tab stop (roving tabindex): last focused row → selected row → first enabled row
  const enabled = rows.filter((r) => !r.node.disabled);
  const tabStop = (
    enabled.find((r) => r.node.value === focused) ??
    enabled.find((r) => r.node.value === selected) ??
    enabled[0]
  )?.node.value;

  const setExpanded = (next: string[]) => {
    if (expandedProp === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };
  const toggle = (v: string) => setExpanded(expanded.includes(v) ? expanded.filter((e) => e !== v) : [...expanded, v]);

  const select = (node: TreeviewNode) => {
    if (node.disabled) return;
    if (value === undefined) setInnerValue(node.value);
    onValueChange?.(node.value);
  };

  const focusRow = (v: string) => {
    setFocused(v);
    items.current.get(v)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const index = rows.findIndex((r) => items.current.get(r.node.value) === event.target);
    if (index < 0) return;
    const row = rows[index]!;
    const step = (dir: 1 | -1) => {
      for (let i = index + dir; i >= 0 && i < rows.length; i += dir) {
        if (!rows[i]!.node.disabled) {
          focusRow(rows[i]!.node.value);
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
        const hit = event.key === 'Home' ? enabled[0] : enabled[enabled.length - 1];
        if (hit) focusRow(hit.node.value);
        break;
      }
      case 'ArrowRight':
        event.preventDefault();
        if (row.branch) {
          if (!row.expanded) toggle(row.node.value);
          else {
            const child = rows[index + 1];
            if (child && !child.node.disabled) focusRow(child.node.value);
          }
        }
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (row.branch && row.expanded) toggle(row.node.value);
        else if (row.parent !== undefined) focusRow(row.parent);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        select(row.node);
        break;
      default:
    }
  };

  const renderList = (list: TreeviewNode[], level: number): ReactNode =>
    list.map((node) => {
      const branch = !!node.children && node.children.length > 0;
      const isExpanded = branch && expanded.includes(node.value);
      return (
        <li
          key={node.value}
          ref={(el) => {
            if (el) items.current.set(node.value, el);
            else items.current.delete(node.value);
          }}
          role="treeitem"
          aria-level={level + 1}
          aria-labelledby={textId(node.value)}
          aria-selected={selected === node.value}
          aria-expanded={branch ? isExpanded : undefined}
          aria-disabled={node.disabled ? true : undefined}
          tabIndex={tabStop === node.value ? 0 : -1}
          className="rgu-treeview__item"
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocused(node.value);
          }}
        >
          <div
            className="rgu-treeview__row"
            style={{ '--rgu-treeview-level': level } as CSSProperties}
            onClick={() => {
              if (node.disabled) return;
              focusRow(node.value);
              select(node);
            }}
          >
            <span
              className="rgu-treeview__toggle"
              aria-hidden="true"
              onClick={(event) => {
                if (!branch || node.disabled) return;
                event.stopPropagation();
                focusRow(node.value);
                toggle(node.value);
              }}
            />
            <span id={textId(node.value)} className="rgu-treeview__text">
              {node.label}
            </span>
          </div>
          {isExpanded && (
            <ul role="group" className="rgu-treeview__group">
              {renderList(node.children!, level + 1)}
            </ul>
          )}
        </li>
      );
    });

  const classes = ['rgu-treeview', className].filter(Boolean).join(' ');
  return (
    <ul
      id={id}
      role="tree"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {renderList(nodes, 0)}
    </ul>
  );
}
