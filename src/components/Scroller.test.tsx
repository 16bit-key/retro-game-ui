import { fireEvent, render, screen } from '@testing-library/react';
import { Scroller } from './Scroller';

const setup = (scrollLeft: number) => {
  const view = render(
    <Scroller label="いちらん">
      <span>カード</span>
    </Scroller>,
  ).container.querySelector('.rgu-scroller__view') as HTMLElement;
  Object.defineProperty(view, 'clientWidth', { configurable: true, value: 100 });
  Object.defineProperty(view, 'scrollWidth', { configurable: true, value: 300 });
  view.scrollLeft = scrollLeft;
  fireEvent.scroll(view);
  return view;
};

describe('Scroller', () => {
  it('領域（region）と前後ボタンを描画する', () => {
    render(
      <Scroller label="いちらん">
        <span>カード</span>
      </Scroller>,
    );
    expect(screen.getByRole('region', { name: 'いちらん' })).toBeInTheDocument();
    expect(screen.getByText('カード')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '前へ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '次へ' })).toBeInTheDocument();
  });

  it('先頭では「前へ」が押せず、途中では両方押せ、末尾では「次へ」が押せない', () => {
    const view = setup(0);
    expect(screen.getByRole('button', { name: '前へ' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '次へ' })).toBeEnabled();
    view.scrollLeft = 100;
    fireEvent.scroll(view);
    expect(screen.getByRole('button', { name: '前へ' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '次へ' })).toBeEnabled();
    view.scrollLeft = 200;
    fireEvent.scroll(view);
    expect(screen.getByRole('button', { name: '次へ' })).toBeDisabled();
  });

  it('ボタンで表示幅の割合だけ送る', () => {
    const view = setup(0);
    const scrollBy = vi.fn();
    view.scrollBy = scrollBy as unknown as typeof view.scrollBy;
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(scrollBy).toHaveBeenCalledWith({ left: 80, behavior: 'smooth' });
    view.scrollLeft = 100;
    fireEvent.scroll(view);
    fireEvent.click(screen.getByRole('button', { name: '前へ' }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -80, behavior: 'smooth' });
  });
});
