import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Pagination, paginationSlots } from './Pagination';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const paginationCss = readCss('components/pagination.css');

const gaps = () => document.querySelectorAll('.rgu-pagination__gap');
const pageButton = (n: number) => screen.getByRole('button', { name: `${n} ページ` });

describe('paginationSlots', () => {
  it('総数が少ないときは省略なしで全ページ', () => {
    expect(paginationSlots(5, 3, 1, 1)).toEqual([1, 2, 3, 4, 5]);
    expect(paginationSlots(7, 4, 1, 1)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('先頭付近: 後ろだけ省略', () => {
    expect(paginationSlots(20, 1, 1, 1)).toEqual([1, 2, 3, 4, 5, 'gap-end', 20]);
  });

  it('中ほど: 前後を省略', () => {
    expect(paginationSlots(20, 10, 1, 1)).toEqual([1, 'gap-start', 9, 10, 11, 'gap-end', 20]);
  });

  it('末尾付近: 前だけ省略', () => {
    expect(paginationSlots(20, 20, 1, 1)).toEqual([1, 'gap-start', 16, 17, 18, 19, 20]);
  });

  it('省略が 1 ページ分しか隠さないときは番号で埋める', () => {
    // 8 pages, current 5: only 7 would remain at the back, so show the number instead of an ellipsis (the front hides pages 2–3, i.e. two pages, so it is elided)
    expect(paginationSlots(8, 5, 1, 1)).toEqual([1, 'gap-start', 4, 5, 6, 7, 8]);
    // 8 pages, current 4: only 2 would remain at the front, so show the number
    expect(paginationSlots(8, 4, 1, 1)).toEqual([1, 2, 3, 4, 5, 'gap-end', 8]);
    expect(paginationSlots(9, 5, 1, 1)).toEqual([1, 'gap-start', 4, 5, 6, 'gap-end', 9]);
  });

  it('siblingCount・boundaryCount を変えられる', () => {
    expect(paginationSlots(30, 15, 2, 2)).toEqual([1, 2, 'gap-start', 13, 14, 15, 16, 17, 'gap-end', 29, 30]);
  });

  it('0 ページなら空', () => {
    expect(paginationSlots(0, 1, 1, 1)).toEqual([]);
  });
});

describe('Pagination', () => {
  it('nav に名前が付き、現在ページだけ aria-current="page"', () => {
    render(<Pagination count={5} defaultPage={2} />);
    expect(screen.getByRole('navigation', { name: 'ページ送り' })).toHaveClass('rgu-pagination');
    expect(pageButton(2)).toHaveAttribute('aria-current', 'page');
    expect(pageButton(3)).not.toHaveAttribute('aria-current');
  });

  it('label で名前を変えられる', () => {
    render(<Pagination count={3} label="記事の一覧" />);
    expect(screen.getByRole('navigation', { name: '記事の一覧' })).toBeInTheDocument();
  });

  it('省略（…）は読み上げ対象外で、ボタンではない', () => {
    render(<Pagination count={20} defaultPage={10} />);
    expect(gaps()).toHaveLength(2);
    gaps().forEach((el) => expect(el).toHaveAttribute('aria-hidden', 'true'));
    expect(screen.queryByRole('button', { name: '…' })).toBeNull();
  });

  it('非制御: 番号・前後で移動し、onPageChange が呼ばれる', () => {
    const onPageChange = vi.fn();
    render(<Pagination count={5} defaultPage={2} onPageChange={onPageChange} />);
    fireEvent.click(pageButton(4));
    expect(pageButton(4)).toHaveAttribute('aria-current', 'page');
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    fireEvent.click(screen.getByRole('button', { name: '前のページ' }));
    expect(pageButton(3)).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: '次のページ' }));
    expect(pageButton(4)).toHaveAttribute('aria-current', 'page');
  });

  it('端では前／次が無効になる', () => {
    const { rerender } = render(<Pagination count={5} page={1} />);
    expect(screen.getByRole('button', { name: '前のページ' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '次のページ' })).not.toBeDisabled();
    rerender(<Pagination count={5} page={5} />);
    expect(screen.getByRole('button', { name: '次のページ' })).toBeDisabled();
  });

  it('最初・最後ボタンは showFirstLast のときだけ出て、端へ移る', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(<Pagination count={20} defaultPage={10} onPageChange={onPageChange} />);
    expect(screen.queryByRole('button', { name: '最初のページ' })).toBeNull();
    rerender(<Pagination count={20} defaultPage={10} onPageChange={onPageChange} showFirstLast />);
    fireEvent.click(screen.getByRole('button', { name: '最後のページ' }));
    expect(onPageChange).toHaveBeenLastCalledWith(20);
    fireEvent.click(screen.getByRole('button', { name: '最初のページ' }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });

  it('現在ページを押しても onPageChange は呼ばれない', () => {
    const onPageChange = vi.fn();
    render(<Pagination count={5} defaultPage={2} onPageChange={onPageChange} />);
    fireEvent.click(pageButton(2));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('制御: 利用側が更新するまで現在ページは変わらない', () => {
    const onPageChange = vi.fn();
    render(<Pagination count={5} page={2} onPageChange={onPageChange} />);
    fireEvent.click(pageButton(4));
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(pageButton(2)).toHaveAttribute('aria-current', 'page');
  });

  it('制御: 利用側の状態更新で移る', () => {
    function Host() {
      const [p, setP] = useState(1);
      return <Pagination count={5} page={p} onPageChange={setP} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: '次のページ' }));
    expect(pageButton(2)).toHaveAttribute('aria-current', 'page');
  });

  it('範囲外のページ指定は端に丸められる', () => {
    render(<Pagination count={5} page={99} />);
    expect(pageButton(5)).toHaveAttribute('aria-current', 'page');
  });

  it('disabled では全てのボタンが無効で、押しても呼ばれない', () => {
    const onPageChange = vi.fn();
    render(<Pagination count={5} defaultPage={2} disabled onPageChange={onPageChange} />);
    screen.getAllByRole('button').forEach((el) => expect(el).toBeDisabled());
    fireEvent.click(pageButton(4));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + paginationCss);
    render(
      <ThemeProvider>
        <Pagination count={3} />
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('navigation'), '--rgu-color-bg')).toBe('#1c1c40');
  });
});
