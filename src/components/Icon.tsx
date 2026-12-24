import type { SVGAttributes } from 'react';
import { getIconPath } from './icon-glyphs';

export type IconProps = {
  /** Name of a registered glyph. */
  name: string;
  /** A number means px. If omitted, it is 1em and follows the font size. */
  size?: number | string;
  /** Name for screen readers. If absent, the icon is treated as decorative (aria-hidden). */
  title?: string;
} & Omit<SVGAttributes<SVGSVGElement>, 'name' | 'children'>;

/** An inline SVG glyph that inherits currentColor. Draws nothing for an unregistered name. */
export function Icon({ name, size = '1em', title, className, ...rest }: IconProps) {
  const path = getIconPath(name);
  if (path === undefined) {
    console.warn(`[Icon] 未登録の name です: ${name}`);
    return null;
  }
  const classes = ['rgu-icon', className].filter(Boolean).join(' ');
  const a11y = title ? { role: 'img' } : { 'aria-hidden': true as const };
  return (
    <svg
      focusable="false"
      {...a11y}
      {...rest}
      className={classes}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      data-icon={name}
    >
      {title ? <title>{title}</title> : null}
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}
