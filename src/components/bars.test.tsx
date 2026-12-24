import { fireEvent, render, screen } from '@testing-library/react';
import { AppBar } from './AppBar';
import { SystemBar } from './SystemBar';
import { Toolbar } from './Toolbar';
import { Footer } from './Footer';
import { ActionBar } from './ActionBar';
import { Breadcrumbs } from './Breadcrumbs';

describe('AppBar', () => {
  it('header.rgu-appbar に左・中央・右の領域を描画する', () => {
    render(<AppBar start="S" center="C" end="E" className="mine" />);
    const bar = screen.getByRole('banner');
    expect(bar).toHaveClass('rgu-appbar', 'mine');
    expect(bar.querySelector('.rgu-appbar__start')).toHaveTextContent('S');
    expect(bar.querySelector('.rgu-appbar__center')).toHaveTextContent('C');
    expect(bar.querySelector('.rgu-appbar__end')).toHaveTextContent('E');
  });
});

describe('SystemBar', () => {
  it('左右の領域を描画し、属性を素通しする', () => {
    const { container } = render(<SystemBar start="L" end="R" data-x="1" />);
    const bar = container.firstElementChild!;
    expect(bar).toHaveClass('rgu-systembar');
    expect(bar).toHaveAttribute('data-x', '1');
    expect(bar.querySelector('.rgu-systembar__start')).toHaveTextContent('L');
    expect(bar.querySelector('.rgu-systembar__end')).toHaveTextContent('R');
  });
});

describe('Toolbar', () => {
  it('題字とアクションを描画し、題字が toolbar の名前になる', () => {
    render(<Toolbar title="どうぐ" actions={<button type="button">そうさ</button>} />);
    const bar = screen.getByRole('toolbar', { name: 'どうぐ' });
    expect(bar).toHaveClass('rgu-toolbar');
    expect(screen.getByText('どうぐ')).toHaveClass('rgu-toolbar__title');
    expect(bar).toContainElement(screen.getByRole('button', { name: 'そうさ' }));
  });

  it('題字が無ければ題字要素と名前の参照を出さない', () => {
    render(<Toolbar aria-label="x" />);
    const bar = screen.getByRole('toolbar', { name: 'x' });
    expect(bar.querySelector('.rgu-toolbar__title')).toBeNull();
    expect(bar).not.toHaveAttribute('aria-labelledby', expect.stringMatching(/./));
  });
});

describe('Footer', () => {
  it('footer.rgu-footer に3領域を描画する', () => {
    render(<Footer start="S" center="C" end="E" />);
    const bar = screen.getByRole('contentinfo');
    expect(bar).toHaveClass('rgu-footer');
    expect(bar.querySelector('.rgu-footer__start')).toHaveTextContent('S');
    expect(bar.querySelector('.rgu-footer__center')).toHaveTextContent('C');
    expect(bar.querySelector('.rgu-footer__end')).toHaveTextContent('E');
  });
});

describe('ActionBar', () => {
  it('件数とアクションを描画し、件数は aria-live 領域に入る', () => {
    render(
      <ActionBar count={3} aria-label="一括操作">
        <button type="button">けす</button>
      </ActionBar>,
    );
    const bar = screen.getByRole('region', { name: '一括操作' });
    expect(bar).toHaveClass('rgu-actionbar');
    expect(bar).not.toHaveAttribute('data-inline');
    const count = bar.querySelector('.rgu-actionbar__count')!;
    expect(count).toHaveAttribute('aria-live', 'polite');
    expect(count).toHaveTextContent('3件選択中');
    expect(screen.getByRole('button', { name: 'けす' })).toBeInTheDocument();
  });

  it('countLabel を差し替えられ、count 未指定なら件数を出さない', () => {
    const { rerender } = render(<ActionBar count={1} countLabel=" selected" aria-label="a" />);
    expect(screen.getByRole('region')).toHaveTextContent('1 selected');
    rerender(<ActionBar aria-label="a" />);
    expect(screen.getByRole('region').querySelector('.rgu-actionbar__number')).toBeNull();
  });

  it('inline で固定を外す印が付く', () => {
    render(<ActionBar inline aria-label="a" />);
    expect(screen.getByRole('region')).toHaveAttribute('data-inline', 'true');
  });
});

describe('Breadcrumbs', () => {
  it('nav に順序付きリストで描画し、最後の項目だけ aria-current="page" になる', () => {
    render(<Breadcrumbs items={[{ label: 'ホーム', href: '/' }, { label: 'せってい', href: '/s' }, { label: 'おと' }]} />);
    const nav = screen.getByRole('navigation', { name: 'breadcrumb' });
    expect(nav).toHaveClass('rgu-breadcrumbs');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).not.toHaveAttribute('aria-current');
    expect(items[1]).not.toHaveAttribute('aria-current');
    expect(items[2]).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'ホーム' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('link', { name: 'おと' })).toBeNull();
  });

  it('href が無く onClick だけの項目はボタンになり、押すと呼ばれる', () => {
    const onClick = vi.fn();
    render(<Breadcrumbs items={[{ label: 'ホーム', onClick }, { label: 'ここ', onClick }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'ホーム' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    // The current location is not made an interaction target
    expect(screen.queryByRole('button', { name: 'ここ' })).toBeNull();
  });

  it('aria-label を上書きできる', () => {
    render(<Breadcrumbs aria-label="現在地" items={[{ label: 'a' }]} />);
    expect(screen.getByRole('navigation', { name: '現在地' })).toBeInTheDocument();
  });
});
