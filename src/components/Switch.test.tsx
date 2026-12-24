import { fireEvent, render, screen } from '@testing-library/react';
import { Switch } from './Switch';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const pastel16 = readCss('themes/pastel-16.css');
const switchCss = readCss('components/switch.css');

describe('Switch', () => {
  it('role=switch の入力とラベル文言を label.rgu-switch の中に描画する', () => {
    const { container } = render(<Switch label="おと" />);
    expect(container.firstElementChild).toHaveClass('rgu-switch');
    const sw = screen.getByRole('switch', { name: 'おと' });
    expect(sw).toHaveClass('rgu-switch__input');
    expect(screen.getByText('おと')).toHaveClass('rgu-switch__label');
  });

  it('非制御: defaultChecked から始まり、クリックで切り替わる', () => {
    const onChange = vi.fn();
    render(<Switch label="おと" defaultChecked onChange={onChange} />);
    const sw = screen.getByRole('switch');
    expect(sw).toBeChecked();
    fireEvent.click(sw);
    expect(sw).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('制御: checked の持ち主は利用側', () => {
    const { rerender } = render(<Switch label="おと" checked={false} onChange={() => undefined} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).not.toBeChecked();
    rerender(<Switch label="おと" checked onChange={() => undefined} />);
    expect(screen.getByRole('switch')).toBeChecked();
  });

  it('disabled を受ける', () => {
    render(<Switch label="おと" disabled />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });

  it('テーマ属性配下でスイッチ用トークンが効き、テーマごとに角が違う', () => {
    injectCss(classic16 + switchCss);
    render(
      <ThemeProvider>
        <Switch label="おと" />
      </ThemeProvider>,
    );
    const sw = screen.getByRole('switch');
    expect(resolveToken(sw, '--rgu-switch-track-on')).toBe('var(--rgu-color-accent)');
    expect(resolveToken(sw, '--rgu-switch-radius')).toBe('0');
    expect(pastel16).toContain('--rgu-switch-radius: var(--rgu-radius);');
  });
});
