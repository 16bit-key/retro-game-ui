import { useState } from 'react';
import { Rating } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 180 };

export default function RatingCell() {
  const [rating, setRating] = useState(3);
  return (
    <Cell name="Rating">
      <Rating aria-label="Rating" value={rating} onValueChange={setRating} />
    </Cell>
  );
}
