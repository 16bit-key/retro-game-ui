import { useState } from 'react';
import { PasswordInput } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 70 };

export default function PasswordInputCell() {
  const [secret, setSecret] = useState('hiragana');
  return (
    <Cell name="PasswordInput">
      <PasswordInput label="Password" value={secret} onChange={(e) => setSecret(e.target.value)} />
    </Cell>
  );
}
