import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Drawer } from './Drawer';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const drawerCss = readCss('components/drawer.css');

describe('Drawer（常設）', () => {
  it('nav として名前が付き、閉じていると非表示（DOM には残る）', () => {
    const { container } = render(
      <Drawer label="メニュー">
        <a href="#a">項目</a>
      </Drawer>,
    );
    const nav = container.querySelector('nav')!;
    expect(nav).toHaveClass('rgu-drawer', 'rgu-drawer--persistent', 'rgu-drawer--left');
    expect(nav).toHaveAttribute('aria-label', 'メニュー');
    expect(nav).toHaveAttribute('hidden');
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('開くと表示され、覆いは出ない', () => {
    render(
      <Drawer label="メニュー" defaultOpen>
        <a href="#a">項目</a>
      </Drawer>,
    );
    expect(screen.getByRole('navigation', { name: 'メニュー' })).toBeVisible();
    expect(screen.queryByTestId('rgu-drawer-backdrop')).toBeNull();
  });

  it('side で出る側の修飾クラスが付く', () => {
    render(<Drawer label="メニュー" defaultOpen side="right" />);
    expect(screen.getByRole('navigation')).toHaveClass('rgu-drawer--right');
  });

  it('常設では Esc で閉じ要求を出さない', () => {
    const onOpenChange = vi.fn();
    render(<Drawer label="メニュー" defaultOpen onOpenChange={onOpenChange} />);
    fireEvent.keyDown(screen.getByRole('navigation'), { key: 'Escape' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('制御: open の変更で表示が切り替わる', () => {
    const { rerender } = render(<Drawer label="メニュー" open={false} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    rerender(<Drawer label="メニュー" open />);
    expect(screen.getByRole('navigation')).toBeVisible();
  });
});

describe('Drawer（覆い付き）', () => {
  it('閉じていると何も描画しない', () => {
    const { container } = render(<Drawer label="メニュー" variant="overlay" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('開くと dialog（aria-modal）と覆いが出て、パネル内の最初の要素へフォーカスが移る', () => {
    render(
      <Drawer label="メニュー" variant="overlay" defaultOpen>
        <a href="#a">項目</a>
      </Drawer>,
    );
    const dialog = screen.getByRole('dialog', { name: 'メニュー' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveClass('rgu-drawer--overlay');
    expect(screen.getByTestId('rgu-drawer-backdrop')).toHaveClass('rgu-drawer__backdrop');
    expect(screen.getByRole('link', { name: '項目' })).toHaveFocus();
  });

  it('フォーカス可能な要素が無ければパネル自体へフォーカスが移る', () => {
    render(<Drawer label="メニュー" variant="overlay" defaultOpen />);
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('非制御: 覆いのクリックで閉じ、onOpenChange(false) が呼ばれる', () => {
    const onOpenChange = vi.fn();
    render(<Drawer label="メニュー" variant="overlay" defaultOpen onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByTestId('rgu-drawer-backdrop'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('非制御: Esc で閉じる', () => {
    const onOpenChange = vi.fn();
    render(<Drawer label="メニュー" variant="overlay" defaultOpen onOpenChange={onOpenChange} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('制御: 利用側が更新するまで閉じない', () => {
    const onOpenChange = vi.fn();
    render(<Drawer label="メニュー" variant="overlay" open onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByTestId('rgu-drawer-backdrop'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('制御: 利用側の状態更新で閉じる', () => {
    function Host() {
      const [open, setOpen] = useState(true);
      return <Drawer label="メニュー" variant="overlay" open={open} onOpenChange={setOpen} />;
    }
    render(<Host />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('利用側の onKeyDown が先に呼ばれ、preventDefault されたら Esc で閉じない', () => {
    const onOpenChange = vi.fn();
    render(
      <Drawer
        label="メニュー"
        variant="overlay"
        defaultOpen
        onOpenChange={onOpenChange}
        onKeyDown={(e) => e.preventDefault()}
      />,
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('Tab／Shift+Tab はパネル内で循環する', () => {
    render(
      <Drawer label="メニュー" variant="overlay" defaultOpen>
        <a href="#a">先頭</a>
        <a href="#b">末尾</a>
      </Drawer>,
    );
    const first = screen.getByRole('link', { name: '先頭' });
    const last = screen.getByRole('link', { name: '末尾' });
    expect(first).toHaveFocus();
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('閉じたとき、開く前にフォーカスのあった要素へ戻す', () => {
    const ui = (open: boolean) => (
      <div>
        <button>きっかけ</button>
        <Drawer label="メニュー" variant="overlay" open={open}>
          <a href="#a">項目</a>
        </Drawer>
      </div>
    );
    const { rerender } = render(ui(false));
    const opener = screen.getByRole('button', { name: 'きっかけ' });
    opener.focus();
    rerender(ui(true));
    expect(screen.getByRole('link', { name: '項目' })).toHaveFocus();
    rerender(ui(false));
    expect(opener).toHaveFocus();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + drawerCss);
    render(
      <ThemeProvider>
        <Drawer label="メニュー" defaultOpen />
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('navigation'), '--rgu-color-bg')).toBe('#1c1c40');
  });
});
