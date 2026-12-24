import { useState } from 'react';
import { Button, Lightbox } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, swatch } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 160 };

export default function LightboxCell() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  return (
    <Cell name="Lightbox">
      <Button onClick={() => setLightboxOpen(true)}>Open the image</Button>
      <Lightbox
        items={[
          { src: swatch('#4060c0'), alt: 'Blue picture', caption: 'Blue picture' },
          { src: swatch('#c06040'), alt: 'Red picture', caption: 'Red picture' },
        ]}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </Cell>
  );
}
