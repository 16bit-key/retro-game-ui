import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const buttonCss = readCss('components/button.css');

describe('Button', () => {
  it('ラベルを描画し、既定で type="button" になる', () => {
    render(<Button>はい</Button>);
    const btn = screen.getByRole('button', { name: 'はい' });
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveClass('rgu-button');
  });

  it('クリックで onClick が呼ばれる', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>はい</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disabled のときはクリックできない', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        はい
      </Button>,
    );
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + buttonCss);
    render(
      <ThemeProvider>
        <Button>はい</Button>
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('button'), '--rgu-cursor-color')).toBe('#d9a441');
  });
});
