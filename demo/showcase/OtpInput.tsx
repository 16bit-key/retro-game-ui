import { useState } from 'react';
import { OtpInput } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 190 };

export default function OtpInputCell() {
  const [otp, setOtp] = useState('');
  return (
    <Cell name="OtpInput">
      <div className="sc-stack">
        <span>Confirmation code ({otp.length} / 6)</span>
        <OtpInput aria-label="Confirmation code" value={otp} onValueChange={setOtp} cellLabel="Digits" />
      </div>
    </Cell>
  );
}
