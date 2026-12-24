import type { HTMLAttributes, ReactNode } from 'react';

export type WelcomeItem = {
  key: string;
  /** Symbol placed to the left of the item. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
};

export type WelcomeProps = {
  /** Symbol at the top center. */
  icon?: ReactNode;
  /** Greeting heading. */
  title?: ReactNode;
  /** Greeting description. */
  description?: ReactNode;
  /** Feature-introduction items. If onItemSelect is given, they become selectable rows. */
  items?: WelcomeItem[];
  /** Receives the key when an item is chosen (click, Enter, Space). */
  onItemSelect?: (key: string) => void;
  /** Actions placed below (a row of buttons, etc.). */
  actions?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'title'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Chat start screen. Shows a greeting and a list of feature introductions in a window-style frame. */
export function Welcome({
  icon,
  title,
  description,
  items,
  onItemSelect,
  actions,
  className,
  children,
  ...rest
}: WelcomeProps) {
  const classes = ['rgu-welcome', className].filter(Boolean).join(' ');
  const interactive = typeof onItemSelect === 'function';
  return (
    <section {...rest} className={classes}>
      {has(icon) && (
        <span className="rgu-welcome__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {has(title) && <h2 className="rgu-welcome__title">{title}</h2>}
      {has(description) && <p className="rgu-welcome__description">{description}</p>}
      {has(children) && <div className="rgu-welcome__body">{children}</div>}
      {items && items.length > 0 && (
        <ul className="rgu-welcome__items">
          {items.map((item) => {
            const content = (
              <>
                {has(item.icon) && (
                  <span className="rgu-welcome__item-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="rgu-welcome__item-text">
                  <span className="rgu-welcome__item-title">{item.title}</span>
                  {has(item.description) && <span className="rgu-welcome__item-description">{item.description}</span>}
                </span>
              </>
            );
            return (
              <li key={item.key} className="rgu-welcome__item">
                {interactive ? (
                  <button
                    type="button"
                    className="rgu-welcome__item-button"
                    disabled={item.disabled}
                    onClick={() => onItemSelect(item.key)}
                  >
                    {content}
                  </button>
                ) : (
                  <div className="rgu-welcome__item-static" aria-disabled={item.disabled ? 'true' : undefined}>
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {has(actions) && <div className="rgu-welcome__actions">{actions}</div>}
    </section>
  );
}
