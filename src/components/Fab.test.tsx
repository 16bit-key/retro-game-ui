import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Fab } from './Fab';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const fabCss = readCss('components/fab.css');

describe('Fab', () => {
  it('記号を中身にし、名前は aria-label で付く（記号は読み上げ対象外）', () => {
    render(<Fab label="追加">+</Fab>);
    const button = screen.getByRole('button', { name: '追加' });
    expect(button).toHaveClass('rgu-fab');
    expect(button).toHaveAttribute('type', 'button');
    expect(button.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('既定は固定せず、position で隅の修飾クラスが付く', () => {
    const { rerender } = render(<Fab label="追加">+</Fab>);
    expect(screen.getByRole('button').className).toBe('rgu-fab');
    rerender(
      <Fab label="追加" position="bottom-right">
        +
      </Fab>,
    );
    expect(screen.getByRole('button')).toHaveClass('rgu-fab--bottom-right');
    rerender(
      <Fab label="追加" position="top-left">
        +
      </Fab>,
    );
    expect(screen.getByRole('button')).toHaveClass('rgu-fab--top-left');
  });

  it('クリックで onClick が呼ばれ、disabled では呼ばれない', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Fab label="追加" onClick={onClick}>
        +
      </Fab>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Fab label="追加" onClick={onClick} disabled>
        +
      </Fab>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ref がボタンに渡る', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Fab label="追加" ref={ref}>
        +
      </Fab>,
    );
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + fabCss);
    render(
      <ThemeProvider>
        <Fab label="追加">+</Fab>
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('button'), '--rgu-color-accent')).not.toBe('');
  });
});
