import { ImageViewer } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

const viewerSrc =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='160'><rect width='240' height='160' fill='#486'/><circle cx='120' cy='80' r='50' fill='#fc6'/><path d='M0 160L80 90L140 140L190 100L240 160Z' fill='#234'/></svg>",
  );

export const meta: ShowcaseCellMeta = { category: 'data', order: 40 };

export default function ImageViewerCell() {
  return (
    <Cell name="ImageViewer">
      <ImageViewer src={viewerSrc} alt="Sample picture" />
    </Cell>
  );
}
