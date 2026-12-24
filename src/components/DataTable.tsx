import { useState } from 'react';
import type { ReactNode, TableHTMLAttributes } from 'react';
import { Button } from './Button';
import { Checkbox } from './Checkbox';

export type DataTableColumn = {
  /** The key used to look up this column's value in each row of rows. */
  key: string;
  header: ReactNode;
  /** Horizontal alignment of the cells. Default is left. */
  align?: 'left' | 'center' | 'right';
  /** When true, can be sorted from the heading. */
  sortable?: boolean;
};

export type DataTableSort = { key: string; direction: 'asc' | 'desc' };

export type DataTableProps = {
  columns: DataTableColumn[];
  rows: Array<Record<string, ReactNode>>;
  caption?: ReactNode;
  /** Key of the column that uniquely identifies a row. If omitted, the index in the original order (as a string). Used to identify the selection. */
  rowKey?: string;
  /** When set, sorting is controlled (null means no sorting). */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** When true, shows a checkbox in the first column. */
  selectable?: boolean;
  /** Identifiers of the selected rows. Controlled mode when set. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Rows per page. If omitted, no paging. */
  pageSize?: number;
  /** The displayed page (0-based). Controlled mode when set. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
} & Omit<TableHTMLAttributes<HTMLTableElement>, 'defaultValue'>;

const cellClass = (align: DataTableColumn['align']) =>
  align && align !== 'left' ? `rgu-data-table__cell--${align}` : undefined;

const compare = (a: ReactNode, b: ReactNode): number => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), 'ja', { numeric: true });
};

/** A table with built-in sorting, row selection, and paging. Sorting cycles none → ascending → descending → none. No virtualization. */
export function DataTable({
  columns,
  rows,
  caption,
  rowKey,
  sort,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selected,
  defaultSelected = [],
  onSelectedChange,
  pageSize,
  page,
  defaultPage = 0,
  onPageChange,
  className,
  ...rest
}: DataTableProps) {
  const [innerSort, setInnerSort] = useState<DataTableSort | null>(defaultSort);
  const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelected);
  const [innerPage, setInnerPage] = useState(defaultPage);
  const classes = ['rgu-data-table', className].filter(Boolean).join(' ');
  const hasCaption = caption !== undefined && caption !== null;

  const currentSort = sort !== undefined ? sort : innerSort;
  const currentSelected = selected !== undefined ? selected : innerSelected;

  const idOf = (row: Record<string, ReactNode>, index: number) =>
    rowKey !== undefined ? String(row[rowKey]) : String(index);

  // Sort while keeping the original indices (stable sort).
  const indexed = rows.map((row, index) => ({ row, id: idOf(row, index) }));
  if (currentSort) {
    const { key, direction } = currentSort;
    indexed.sort((x, y) => (direction === 'asc' ? 1 : -1) * compare(x.row[key], y.row[key]));
  }

  const size = pageSize !== undefined && pageSize > 0 ? pageSize : undefined;
  const pageCount = size ? Math.max(1, Math.ceil(indexed.length / size)) : 1;
  const requestedPage = page !== undefined ? page : innerPage;
  const currentPage = Math.min(Math.max(requestedPage, 0), pageCount - 1);
  const visible = size ? indexed.slice(currentPage * size, (currentPage + 1) * size) : indexed;

  const changeSort = (next: DataTableSort | null) => {
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };
  const cycleSort = (key: string) => {
    if (currentSort?.key !== key) changeSort({ key, direction: 'asc' });
    else if (currentSort.direction === 'asc') changeSort({ key, direction: 'desc' });
    else changeSort(null);
  };

  const changeSelected = (next: string[]) => {
    if (selected === undefined) setInnerSelected(next);
    onSelectedChange?.(next);
  };
  const toggleRow = (id: string) =>
    changeSelected(currentSelected.includes(id) ? currentSelected.filter((s) => s !== id) : [...currentSelected, id]);

  const visibleIds = visible.map((v) => v.id);
  const checkedCount = visibleIds.filter((id) => currentSelected.includes(id)).length;
  const allChecked = visibleIds.length > 0 && checkedCount === visibleIds.length;
  const toggleAll = () =>
    changeSelected(
      allChecked
        ? currentSelected.filter((s) => !visibleIds.includes(s))
        : [...currentSelected, ...visibleIds.filter((id) => !currentSelected.includes(id))],
    );

  const changePage = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), pageCount - 1);
    if (clamped === currentPage) return;
    if (page === undefined) setInnerPage(clamped);
    onPageChange?.(clamped);
  };

  return (
    <div className={classes}>
      <table {...rest} className="rgu-data-table__table">
        {hasCaption && <caption className="rgu-data-table__caption">{caption}</caption>}
        <thead>
          <tr>
            {selectable && (
              <th scope="col" className="rgu-data-table__select">
                <Checkbox
                  aria-label="このページをすべて選ぶ"
                  checked={allChecked}
                  indeterminate={checkedCount > 0 && !allChecked}
                  onChange={toggleAll}
                />
              </th>
            )}
            {columns.map((col) => {
              const active = currentSort?.key === col.key ? currentSort.direction : undefined;
              const ariaSort = !col.sortable
                ? undefined
                : active === 'asc'
                  ? 'ascending'
                  : active === 'desc'
                    ? 'descending'
                    : 'none';
              return (
                <th key={col.key} scope="col" aria-sort={ariaSort} className={cellClass(col.align)}>
                  {col.sortable ? (
                    <button
                      type="button"
                      className="rgu-data-table__sort"
                      data-direction={active}
                      onClick={() => cycleSort(col.key)}
                    >
                      {col.header}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map(({ row, id }) => {
            const checked = currentSelected.includes(id);
            return (
              <tr key={id} data-selected={selectable && checked ? 'true' : undefined}>
                {selectable && (
                  <td className="rgu-data-table__select">
                    <Checkbox aria-label="この行を選ぶ" checked={checked} onChange={() => toggleRow(id)} />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key} className={cellClass(col.align)}>
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {size && (
        <nav className="rgu-data-table__pager" aria-label="ページ送り">
          <Button type="button" aria-label="前のページ" disabled={currentPage === 0} onClick={() => changePage(currentPage - 1)}>
            まえ
          </Button>
          <span className="rgu-data-table__page" aria-live="polite">
            {currentPage + 1} / {pageCount}
          </span>
          <Button
            type="button"
            aria-label="次のページ"
            disabled={currentPage >= pageCount - 1}
            onClick={() => changePage(currentPage + 1)}
          >
            つぎ
          </Button>
        </nav>
      )}
    </div>
  );
}
