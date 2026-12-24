import { fireEvent, render, screen } from '@testing-library/react';
import { Checkbox } from './Checkbox';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const checkboxCss = readCss('components/checkbox.css');

describe('Checkbox', () => {
  it('label.rgu-checkbox の中に checkbox とラベル文言を描画する', () => {
    const { container } = render(<Checkbox label="ひかえめ" />);
    expect(container.firstElementChild).toHaveClass('rgu-checkbox');
    const box = screen.getByLabelText('ひかえめ');
    expect(box).toHaveAttribute('type', 'checkbox');
    expect(box).toHaveClass('rgu-checkbox__box');
    expect(screen.getByText('ひかえめ')).toHaveClass('rgu-checkbox__label');
  });

  it('label が無ければラベル要素を出さない（aria-label で名前を付けられる）', () => {
    const { container } = render(<Checkbox aria-label="x" />);
    expect(container.querySelector('.rgu-checkbox__label')).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'x' })).toBeInTheDocument();
  });

  it('非制御: defaultChecked から始まり、クリックで切り替わる', () => {
    const onChange = vi.fn();
    render(<Checkbox label="a" defaultChecked onChange={onChange} />);
    const box = screen.getByLabelText('a');
    expect(box).toBeChecked();
    fireEvent.click(box);
    expect(box).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('制御: checked の持ち主は利用側', () => {
    const { rerender } = render(<Checkbox label="a" checked={false} onChange={() => undefined} />);
    const box = screen.getByLabelText('a');
    fireEvent.click(box);
    expect(box).not.toBeChecked();
    rerender(<Checkbox label="a" checked onChange={() => undefined} />);
    expect(box).toBeChecked();
  });

  it('ラベルのクリックでも切り替わる', () => {
    render(<Checkbox label="a" />);
    fireEvent.click(screen.getByText('a'));
    expect(screen.getByLabelText('a')).toBeChecked();
  });

  it('indeterminate で中間状態になり、false に戻すと解除される', () => {
    const { rerender } = render(<Checkbox label="a" indeterminate />);
    expect(screen.getByLabelText('a')).toBePartiallyChecked();
    rerender(<Checkbox label="a" indeterminate={false} />);
    expect(screen.getByLabelText('a')).not.toBePartiallyChecked();
  });

  it('disabled を受け、className は外側に付く', () => {
    const { container } = render(<Checkbox label="a" disabled className="mine" />);
    expect(screen.getByLabelText('a')).toBeDisabled();
    expect(container.firstElementChild).toHaveClass('rgu-checkbox', 'mine');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + checkboxCss);
    render(
      <ThemeProvider>
        <Checkbox label="a" />
      </ThemeProvider>,
    );
    const box = screen.getByLabelText('a');
    expect(resolveToken(box, '--rgu-check-mark-content')).toBe("'\\2713'");
    expect(resolveToken(box, '--rgu-color-accent')).toBe('#d9a441');
  });
});
