import { useState } from 'react';
import { InfiniteScroll } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 70 };

export default function InfiniteScrollCell() {
  const [items, setItems] = useState(10);
  const [itemsLoading, setItemsLoading] = useState(false);
  return (
    <Cell name="InfiniteScroll">
      <InfiniteScroll
        scrollable
        label="Item list"
        style={{ height: '10rem' }}
        hasMore={items < 30}
        loading={itemsLoading}
        onLoadMore={() => {
          setItemsLoading(true);
          setTimeout(() => {
            setItems((n) => n + 10);
            setItemsLoading(false);
          }, 500);
        }}
      >
        {Array.from({ length: items }, (_, i) => (
          <div key={i}>Items {i + 1}</div>
        ))}
      </InfiniteScroll>
    </Cell>
  );
}
