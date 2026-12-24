import { fireEvent, render, screen } from '@testing-library/react';
import { Rating } from './Rating';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const ratingCss = readCss('components/rating.css');

const filled = (el: HTMLElement) => el.querySelectorAll('[data-filled="true"]').length;

describe('Rating', () => {
  it('max 個の記号と aria（slider・0〜max・現在値）を描画する', () => {
    const { container } = render(<Rating aria-label="ひょうか" defaultValue={3} max={5} />);
    const rating = screen.getByRole('slider', { name: 'ひょうか' });
    expect(container.firstElementChild).toHaveClass('rgu-rating');
    expect(rating.querySelectorAll('.rgu-rating__item')).toHaveLength(5);
    expect(rating).toHaveAttribute('aria-valuemin', '0');
    expect(rating).toHaveAttribute('aria-valuemax', '5');
    expect(rating).toHaveAttribute('aria-valuenow', '3');
    expect(rating).toHaveAttribute('aria-valuetext', '3／5');
    expect(filled(rating)).toBe(3);
  });

  it('非制御: 記号のクリックで段階が変わる', () => {
    const onValueChange = vi.fn();
    render(<Rating aria-label="ひょうか" onValueChange={onValueChange} />);
    const rating = screen.getByRole('slider');
    fireEvent.click(rating.querySelectorAll('.rgu-rating__item')[3]!);
    expect(rating).toHaveAttribute('aria-valuenow', '4');
    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it('ホバーで仮表示し、離れると元に戻る', () => {
    render(<Rating aria-label="ひょうか" defaultValue={1} />);
    const rating = screen.getByRole('slider');
    fireEvent.mouseEnter(rating.querySelectorAll('.rgu-rating__item')[3]!);
    expect(filled(rating)).toBe(4);
    expect(rating).toHaveAttribute('aria-valuenow', '1');
    fireEvent.mouseLeave(rating);
    expect(filled(rating)).toBe(1);
  });

  it('矢印キー・Home／End で動き、範囲を越えない', () => {
    render(<Rating aria-label="ひょうか" defaultValue={4} />);
    const rating = screen.getByRole('slider');
    fireEvent.keyDown(rating, { key: 'ArrowRight' });
    fireEvent.keyDown(rating, { key: 'ArrowRight' });
    expect(rating).toHaveAttribute('aria-valuenow', '5');
    fireEvent.keyDown(rating, { key: 'ArrowLeft' });
    expect(rating).toHaveAttribute('aria-valuenow', '4');
    fireEvent.keyDown(rating, { key: 'Home' });
    expect(rating).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(rating, { key: 'ArrowDown' });
    expect(rating).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(rating, { key: 'End' });
    expect(rating).toHaveAttribute('aria-valuenow', '5');
  });

  it('制御: value の持ち主は利用側', () => {
    const { rerender } = render(<Rating aria-label="ひょうか" value={2} onValueChange={() => undefined} />);
    const rating = screen.getByRole('slider');
    fireEvent.keyDown(rating, { key: 'ArrowRight' });
    expect(rating).toHaveAttribute('aria-valuenow', '2');
    rerender(<Rating aria-label="ひょうか" value={4} onValueChange={() => undefined} />);
    expect(rating).toHaveAttribute('aria-valuenow', '4');
  });

  it('readOnly: クリック・キー・ホバーで変わらない', () => {
    const onValueChange = vi.fn();
    render(<Rating aria-label="ひょうか" value={3} readOnly onValueChange={onValueChange} />);
    const rating = screen.getByRole('slider');
    expect(rating).toHaveAttribute('aria-readonly', 'true');
    fireEvent.click(rating.querySelectorAll('.rgu-rating__item')[4]!);
    fireEvent.keyDown(rating, { key: 'ArrowRight' });
    fireEvent.mouseEnter(rating.querySelectorAll('.rgu-rating__item')[4]!);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(filled(rating)).toBe(3);
  });

  it('disabled: 変わらず、Tab の対象から外れる', () => {
    const onValueChange = vi.fn();
    render(<Rating aria-label="ひょうか" defaultValue={1} disabled onValueChange={onValueChange} />);
    const rating = screen.getByRole('slider');
    expect(rating).toHaveAttribute('aria-disabled', 'true');
    expect(rating).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(rating, { key: 'ArrowRight' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('テーマ属性配下で記号と色がトークンで決まり、テーマごとに記号が違う', () => {
    injectCss(classic16 + ratingCss);
    render(
      <ThemeProvider>
        <Rating aria-label="ひょうか" />
      </ThemeProvider>,
    );
    const rating = screen.getByRole('slider');
    expect(resolveToken(rating, '--rgu-rating-on-content')).toBe("'\\2605'");
    expect(resolveToken(rating, '--rgu-rating-on-color')).toBe('var(--rgu-color-accent)');
    expect(readCss('themes/pastel-16.css')).toContain("--rgu-rating-on-content: '\\2665';");
    expect(ratingCss).toContain('content: var(--rgu-rating-on-content)');
  });
});
