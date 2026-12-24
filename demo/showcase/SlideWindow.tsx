import { useState } from 'react';
import { Segmented, SlideWindow } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 60 };

export default function SlideWindowCell() {
  const [slidePane, setSlidePane] = useState('one');
  return (
    <Cell name="SlideWindow">
      <div className="sc-stack">
        <Segmented
          aria-label="Face to send"
          options={[
            { value: 'one', label: 'One' },
            { value: 'two', label: 'Two' },
            { value: 'three', label: 'Three' },
          ]}
          value={slidePane}
          onValueChange={setSlidePane}
        />
        <SlideWindow
          value={slidePane}
          panes={[
            { value: 'one', content: 'This is the first face.' },
            { value: 'two', content: 'This is the second face.' },
            { value: 'three', content: 'This is the third face.' },
          ]}
        />
      </div>
    </Cell>
  );
}
