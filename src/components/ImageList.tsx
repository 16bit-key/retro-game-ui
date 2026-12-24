import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { Image } from './Image';

export type ImageListItem = {
  src: string;
  alt: string;
  /** Caption shown below the image. */
  caption?: ReactNode;
  key?: string;
};

export interface ImageListProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children'> {
  items: ImageListItem[];
  /** Number of columns. Default 3. Can also be set with the CSS variable --rgu-imagelist-columns. */
  columns?: number;
  /** Gap (a CSS length, e.g. 'var(--rgu-space-3)'). Can also be set with the CSS variable --rgu-imagelist-gap. */
  gap?: string;
  /** Aspect ratio of each image. Default 1. */
  aspectRatio?: number | string;
}

/** Grid layout of images. */
export function ImageList({ items, columns, gap, aspectRatio = 1, className, style, ...rest }: ImageListProps) {
  const classes = ['rgu-imagelist', className].filter(Boolean).join(' ');
  const vars = {
    ...(columns !== undefined ? { '--rgu-imagelist-columns': Math.max(1, Math.floor(columns)) } : null),
    ...(gap !== undefined ? { '--rgu-imagelist-gap': gap } : null),
    ...style,
  } as CSSProperties;
  return (
    <ul {...rest} className={classes} style={vars}>
      {items.map((item, index) => (
        <li key={item.key ?? `${index}-${item.src}`} className="rgu-imagelist__item">
          <Image src={item.src} alt={item.alt} aspectRatio={aspectRatio} />
          {item.caption !== undefined && item.caption !== null && item.caption !== '' && (
            <span className="rgu-imagelist__caption">{item.caption}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
