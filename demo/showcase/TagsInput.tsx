import { useState } from 'react';
import { TagsInput } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 60 };

export default function TagsInputCell() {
  const [tags, setTags] = useState<string[]>(['Adventure', 'Magic']);
  return (
    <Cell name="TagsInput">
      <TagsInput
        label="Tags (confirm with Enter or comma)"
        value={tags}
        onValueChange={setTags}
        options={[
          { value: 'Adventure', label: 'Adventure' },
          { value: 'Magic', label: 'Magic' },
          { value: 'Star', label: 'Star' },
        ]}
        placeholder="Type and press Enter"
      />
    </Cell>
  );
}
