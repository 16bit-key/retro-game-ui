import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

export type NavLinkProps = {
  /** Whether this is the current location. When true, shown with aria-current="page" and a cursor symbol. */
  active?: boolean;
  /** Disable (aria-disabled. Does not navigate and is removed from the focus order). */
  disabled?: boolean;
  /** Leading decoration. */
  prepend?: ReactNode;
  /** Trailing decoration. */
  append?: ReactNode;
  /** Child items (pass NavLink). They are listed indented by one level. */
  children?: ReactNode;
  /** Text of the link row. */
  label: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>;

/** Link row for navigation. Has current / disabled styles and indented child items. */
export function NavLink({
  active = false,
  disabled = false,
  prepend,
  append,
  label,
  children,
  className,
  onClick,
  tabIndex,
  href,
  ...rest
}: NavLinkProps) {
  const classes = ['rgu-navlink__link', className].filter(Boolean).join(' ');
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <div className="rgu-navlink">
      <a
        {...rest}
        href={disabled ? undefined : href}
        className={classes}
        aria-current={active ? 'page' : undefined}
        aria-disabled={disabled ? true : undefined}
        tabIndex={disabled ? -1 : tabIndex}
        onClick={handleClick}
      >
        {prepend != null ? <span className="rgu-navlink__prepend">{prepend}</span> : null}
        <span className="rgu-navlink__label">{label}</span>
        {append != null ? <span className="rgu-navlink__append">{append}</span> : null}
      </a>
      {children ? <div className="rgu-navlink__children">{children}</div> : null}
    </div>
  );
}
