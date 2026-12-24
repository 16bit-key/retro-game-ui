import { fireEvent, render, screen } from '@testing-library/react';
import { Select } from './Select';
import type { SelectOption } from './Select';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const selectCss = readCss('components/select.css');

const options: SelectOption[] = [
  { value: 'a', label: 'ひのき' },
  { value: 'b', label: 'どうのつるぎ', disabled: true },
  { value: 'c', label: 'はがね' },
];

describe('Select', () => {
  it('div.rgu-select の中に label と select と option 群を描画する', () => {
    const { container } = render(<Select label="ぶき" options={options} />);
    expect(container.firstElementChild).toHaveClass('rgu-select');
    const select = screen.getByLabelText('ぶき');
    expect(select).toHaveClass('rgu-select__field');
    expect(screen.getByText('ぶき')).toHaveClass('rgu-select__label');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('label が無ければ label 要素を出さず、props の id を優先する', () => {
    const { container } = render(<Select options={options} id="s1" aria-label="x" />);
    expect(container.querySelector('label')).toBeNull();
    expect(screen.getByRole('combobox')).toHaveAttribute('id', 's1');
  });

  it('無効な選択肢は disabled になる', () => {
    render(<Select options={options} aria-label="x" />);
    expect(screen.getByRole('option', { name: 'どうのつるぎ' })).toBeDisabled();
    expect(screen.getByRole('option', { name: 'はがね' })).toBeEnabled();
  });

  it('非制御: defaultValue で初期選択され、変更で onChange が呼ばれる', () => {
    const onChange = vi.fn();
    render(<Select label="ぶき" options={options} defaultValue="c" onChange={onChange} />);
    const select = screen.getByLabelText('ぶき') as HTMLSelectElement;
    expect(select.value).toBe('c');
    fireEvent.change(select, { target: { value: 'a' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(select.value).toBe('a');
  });

  it('制御: value に従う', () => {
    render(<Select label="ぶき" options={options} value="a" onChange={() => {}} />);
    expect((screen.getByLabelText('ぶき') as HTMLSelectElement).value).toBe('a');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + selectCss);
    render(
      <ThemeProvider>
        <Select label="ぶき" options={options} />
      </ThemeProvider>,
    );
    const select = screen.getByLabelText('ぶき');
    expect(resolveToken(select, '--rgu-color-accent')).toBe('#d9a441');
    expect(resolveToken(select, '--rgu-color-disabled-bg')).toBe('#282852');
  });
});
