import { fireEvent, render, screen } from '@testing-library/react';
import { PhoneInput } from './PhoneInput';

const countries = [
  { value: 'jp', label: '日本', prefix: '+81' },
  { value: 'us', label: 'アメリカ', prefix: '+1' },
];

const select = () => screen.getByRole('combobox') as HTMLSelectElement;
const number = () => screen.getByRole('textbox') as HTMLInputElement;

describe('PhoneInput', () => {
  it('国・地域の選択と番号欄を描画し、ラベルを番号欄へ結ぶ', () => {
    const { container } = render(<PhoneInput label="でんわ" countries={countries} />);
    expect(container.firstElementChild).toHaveClass('rgu-input', 'rgu-phone-input');
    expect(screen.getByLabelText('でんわ')).toBe(number());
    expect(number()).toHaveAttribute('type', 'tel');
    expect(select()).toHaveAccessibleName('国・地域');
    expect(select()).toHaveClass('rgu-select__field');
    expect(number()).toHaveClass('rgu-input__field');
    expect(screen.getByRole('option', { name: '日本 (+81)' })).toBeInTheDocument();
  });

  it('接頭辞は props の一覧から選んだ国・地域のものを表示する', () => {
    const { container } = render(<PhoneInput countries={countries} />);
    const prefix = () => container.querySelector('.rgu-phone-input__prefix');
    expect(prefix()).toHaveTextContent('+81');
    fireEvent.change(select(), { target: { value: 'us' } });
    expect(prefix()).toHaveTextContent('+1');
  });

  it('非制御: defaultValue から始まり、変更で onValueChange が呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<PhoneInput countries={countries} defaultValue={{ country: 'us', number: '555' }} onValueChange={onValueChange} />);
    expect(select().value).toBe('us');
    expect(number().value).toBe('555');
    fireEvent.change(number(), { target: { value: '5551234' } });
    expect(onValueChange).toHaveBeenLastCalledWith({ country: 'us', number: '5551234' });
    fireEvent.change(select(), { target: { value: 'jp' } });
    expect(onValueChange).toHaveBeenLastCalledWith({ country: 'jp', number: '5551234' });
    expect(number().value).toBe('5551234');
  });

  it('defaultValue が無ければ先頭の国・地域・空の番号から始まる', () => {
    render(<PhoneInput countries={countries} />);
    expect(select().value).toBe('jp');
    expect(number().value).toBe('');
  });

  it('制御: value の持ち主は利用側', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <PhoneInput countries={countries} value={{ country: 'jp', number: '90' }} onValueChange={onValueChange} />,
    );
    fireEvent.change(number(), { target: { value: '901' } });
    expect(onValueChange).toHaveBeenCalledWith({ country: 'jp', number: '901' });
    expect(number().value).toBe('90');
    rerender(<PhoneInput countries={countries} value={{ country: 'us', number: '901' }} onValueChange={onValueChange} />);
    expect(select().value).toBe('us');
    expect(number().value).toBe('901');
  });

  it('error で誤り表示になり、番号欄へ結ぶ', () => {
    render(<PhoneInput label="でんわ" countries={countries} error="形式が違います" />);
    expect(number()).toHaveAttribute('aria-invalid', 'true');
    expect(number()).toHaveAccessibleDescription('形式が違います');
    expect(screen.getByText('形式が違います')).toHaveClass('rgu-input__error');
  });

  it('disabled なら両方無効', () => {
    render(<PhoneInput countries={countries} disabled />);
    expect(select()).toBeDisabled();
    expect(number()).toBeDisabled();
  });

  it('countryLabel で選択欄の名前を変えられる', () => {
    render(<PhoneInput countries={countries} countryLabel="くに" />);
    expect(select()).toHaveAccessibleName('くに');
  });
});
