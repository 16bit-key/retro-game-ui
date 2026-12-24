import { useState } from 'react';
import { PhoneInput } from '../../src/index';
import type { PhoneInputValue } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 240 };

export default function PhoneInputCell() {
  const [phone, setPhone] = useState<PhoneInputValue>({ country: 'jp', number: '' });
  return (
    <Cell name="PhoneInput">
      <PhoneInput
        label="Phone"
        countries={[
          { value: 'jp', label: 'Japan', prefix: '+81' },
          { value: 'us', label: 'United States', prefix: '+1' },
          { value: 'gb', label: 'United Kingdom', prefix: '+44' },
        ]}
        value={phone}
        onValueChange={setPhone}
      />
    </Cell>
  );
}
