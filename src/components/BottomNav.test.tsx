import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { BottomNav } from './BottomNav';
import type { BottomNavItem } from './BottomNav';
import { Badge } from './Badge';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const bottomNavCss = readCss('components/bottom-nav.css');

const items: BottomNavItem[] = [
  { value: 'home', label: 'ホーム', icon: '■' },
  { value: 'mail', label: 'とどいた', icon: '✉', badge: <Badge>3</Badge> },
  { value: 'off', label: 'むこう', icon: '×', disabled: true },
];

const current = () => screen.getAllByRole('button').filter((el) => el.getAttribute('aria-current') === 'page');

describe('BottomNav', () => {
  it('nav に名前が付き、項目が記号＋ラベルで並ぶ', () => {
    render(<BottomNav label="メイン" items={items} />);
    const nav = screen.getByRole('navigation', { name: 'メイン' });
    expect(nav).toHaveClass('rgu-bottomnav');
    expect(nav).not.toHaveClass('rgu-bottomnav--fixed');
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: /ホーム/ }).querySelector('[aria-hidden="true"]')).toHaveTextContent('■');
  });

  it('fixed で下端固定の修飾クラスが付く', () => {
    render(<BottomNav label="メイン" items={items} fixed />);
    expect(screen.getByRole('navigation')).toHaveClass('rgu-bottomnav--fixed');
  });

  it('非制御: defaultValue が現在地になり、クリックで移る', () => {
    const onValueChange = vi.fn();
    render(<BottomNav label="メイン" items={items} defaultValue="home" onValueChange={onValueChange} />);
    expect(current()).toHaveLength(1);
    expect(current()[0]).toHaveTextContent('ホーム');
    fireEvent.click(screen.getByRole('button', { name: /とどいた/ }));
    expect(current()[0]).toHaveTextContent('とどいた');
    expect(onValueChange).toHaveBeenCalledWith('mail');
  });

  it('未指定なら現在地は無い', () => {
    render(<BottomNav label="メイン" items={items} />);
    expect(current()).toHaveLength(0);
  });

  it('制御: 利用側が更新するまで現在地は変わらない', () => {
    const onValueChange = vi.fn();
    render(<BottomNav label="メイン" items={items} value="home" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: /とどいた/ }));
    expect(onValueChange).toHaveBeenCalledWith('mail');
    expect(current()[0]).toHaveTextContent('ホーム');
  });

  it('制御: 利用側の状態更新で現在地が移る', () => {
    function Host() {
      const [v, setV] = useState('home');
      return <BottomNav label="メイン" items={items} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: /とどいた/ }));
    expect(current()[0]).toHaveTextContent('とどいた');
  });

  it('無効な項目は押せない', () => {
    const onValueChange = vi.fn();
    render(<BottomNav label="メイン" items={items} onValueChange={onValueChange} />);
    const off = screen.getByRole('button', { name: /むこう/ });
    expect(off).toBeDisabled();
    fireEvent.click(off);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Badge が記号に重ねて置ける', () => {
    render(<BottomNav label="メイン" items={items} />);
    const badge = screen.getByText('3');
    expect(badge.closest('.rgu-bottomnav__badge')).not.toBeNull();
    expect(badge.closest('.rgu-bottomnav__icon')).not.toBeNull();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + bottomNavCss);
    render(
      <ThemeProvider>
        <BottomNav label="メイン" items={items} />
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('navigation'), '--rgu-color-bg')).toBe('#1c1c40');
  });
});
