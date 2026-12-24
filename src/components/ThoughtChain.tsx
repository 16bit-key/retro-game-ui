import { useId, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type ThoughtStatus = 'pending' | 'running' | 'success' | 'error';

export type ThoughtChainItem = {
  key: string;
  title: ReactNode;
  /** Short supplementary text beside the heading. */
  description?: ReactNode;
  /** Default is pending. */
  status?: ThoughtStatus;
  /** When given, it becomes a detail section that opens and closes by pressing the heading. */
  content?: ReactNode;
};

export type ThoughtChainProps = {
  items: ThoughtChainItem[];
  /** When given, controlled mode (list of keys of the open items). */
  expandedKeys?: string[];
  /** Initial expansion in uncontrolled mode. */
  defaultExpandedKeys?: string[];
  onExpandedKeysChange?: (keys: string[]) => void;
} & HTMLAttributes<HTMLOListElement>;

const STATUS_LABEL: Record<ThoughtStatus, string> = {
  pending: '待機中',
  running: '実行中',
  success: '完了',
  error: '失敗',
};

const present = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Lays out a chain of reasoning steps vertically, showing each step's state and the open/closed detail. */
export function ThoughtChain({
  items,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedKeysChange,
  className,
  ...rest
}: ThoughtChainProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string[]>(defaultExpandedKeys ?? []);
  const open = expandedKeys ?? inner;
  const classes = ['rgu-thought-chain', className].filter(Boolean).join(' ');

  const toggle = (key: string) => {
    const next = open.includes(key) ? open.filter((k) => k !== key) : [...open, key];
    if (expandedKeys === undefined) setInner(next);
    onExpandedKeysChange?.(next);
  };

  return (
    <ol {...rest} className={classes}>
      {items.map((item, index) => {
        const status = item.status ?? 'pending';
        const expandable = present(item.content);
        const expanded = expandable && open.includes(item.key);
        const panelId = `${baseId}-${index}-panel`;
        const head = (
          <>
            <span className="rgu-thought-chain__marker" aria-hidden="true" />
            <span className="rgu-thought-chain__title">{item.title}</span>
            {present(item.description) && <span className="rgu-thought-chain__description">{item.description}</span>}
            <span className="rgu-thought-chain__status">{STATUS_LABEL[status]}</span>
          </>
        );
        return (
          <li
            key={item.key}
            className="rgu-thought-chain__item"
            data-status={status}
            aria-current={status === 'running' ? 'step' : undefined}
          >
            {expandable ? (
              <button
                type="button"
                className="rgu-thought-chain__head"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(item.key)}
              >
                {head}
              </button>
            ) : (
              <div className="rgu-thought-chain__head">{head}</div>
            )}
            {expandable && (
              <div id={panelId} className="rgu-thought-chain__content" hidden={!expanded}>
                {item.content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
