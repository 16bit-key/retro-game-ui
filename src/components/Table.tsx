import type { ReactNode, TableHTMLAttributes } from 'react';

export type TableColumn = {
  /** Key used to look up this column's value in each row of rows. */
  key: string;
  header: ReactNode;
  /** Horizontal alignment of cells (both header and body). Default left. */
  align?: 'left' | 'center' | 'right';
};

export type TableProps = {
  columns: TableColumn[];
  rows: Array<Record<string, ReactNode>>;
  caption?: ReactNode;
} & TableHTMLAttributes<HTMLTableElement>;

const cellClass = (align: TableColumn['align']) =>
  align && align !== 'left' ? `rgu-table__cell--${align}` : undefined;

/** Double-border table. No sorting, selection or paging (display only). */
export function Table({ columns, rows, caption, className, ...rest }: TableProps) {
  const classes = ['rgu-table', className].filter(Boolean).join(' ');
  const hasCaption = caption !== undefined && caption !== null;
  return (
    <table {...rest} className={classes}>
      {hasCaption && <caption className="rgu-table__caption">{caption}</caption>}
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key} scope="col" className={cellClass(col.align)}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {columns.map((col) => (
              <td key={col.key} className={cellClass(col.align)}>
                {row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
