import { useState } from 'react';
import { Banner, Button } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 20 };

export default function BannerCell() {
  const [bannerShown, setBannerShown] = useState(true);
  return (
    <Cell name="Banner">
      <div className="sc-stack">
        {bannerShown ? (
          <Banner
            tone="warning"
            title="Maintenance notice"
            icon="!"
            actions={<Button onClick={() => setBannerShown(false)}>Later</Button>}
            onClose={() => setBannerShown(false)}
          >
            The Star Fortress will be temporarily closed soon.
          </Banner>
        ) : (
          <Button onClick={() => setBannerShown(true)}>Show the announcement banner again</Button>
        )}
      </div>
    </Cell>
  );
}
