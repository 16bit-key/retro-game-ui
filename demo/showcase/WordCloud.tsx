import { useState } from 'react';
import { WordCloud } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 180 };

export default function WordCloudCell() {
  const [word, setWord] = useState<string | null>('Dragon');
  return (
    <Cell name="WordCloud">
      <div className="sc-stack">
        <WordCloud
          aria-label="Frequent words"
          words={[
            { text: 'Dragon', weight: 42 },
            { text: 'Magic', weight: 30 },
            { text: 'Adventure', weight: 18 },
            { text: 'Treasure', weight: 11 },
            { text: 'Inn', weight: 5 },
          ]}
          value={word}
          onValueChange={setWord}
        />
        <span>Chosen word: {word ?? 'None'}</span>
      </div>
    </Cell>
  );
}
