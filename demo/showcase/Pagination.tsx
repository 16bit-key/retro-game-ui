import { useState } from 'react';
import { Pagination } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 90 };

export default function PaginationCell() {
  const [pageNo, setPageNo] = useState(5);
  return (
    <Cell name="Pagination">
      <div className="sc-stack">
        <Pagination count={20} page={pageNo} onPageChange={setPageNo} showFirstLast />
        <span>Current page: {pageNo}</span>
      </div>
    </Cell>
  );
}
