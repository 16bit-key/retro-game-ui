import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { SpeedDial } from './SpeedDial';
import type { SpeedDialAction } from './SpeedDial';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const fabCss = readCss('components/fab.css');
const speedDialCss = readCss('components/speed-dial.css');

const actions: SpeedDialAction[] = [
  { value: 'copy', label: 'コピー', icon: '□' },
  { value: 'share', label: 'きょうゆう', icon: '↗', disabled: true },
  { value: 'print', label: 'いんさつ', icon: '▤' },
];

const trigger = () => screen.getByRole('button', { name: '操作' });

describe('SpeedDial', () => {
  it('閉じていると開くボタンだけが出て、aria-expanded=false', () => {
    const { container } = render(<SpeedDial label="操作" actions={actions} />);
    expect(container.firstElementChild).toHaveClass('rgu-speeddial', 'rgu-speeddial--up');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('開くとアクションが menuitem で並び、無効なアクションは disabled', () => {
    render(<SpeedDial label="操作" actions={actions} defaultOpen />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: '操作' })).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByRole('menuitem', { name: /きょうゆう/ })).toBeDisabled();
  });

  it('開くボタンの記号は既定が + で、変えられる', () => {
    const { rerender } = render(<SpeedDial label="操作" actions={actions} />);
    expect(trigger()).toHaveTextContent('+');
    rerender(<SpeedDial label="操作" actions={actions} icon="★" />);
    expect(trigger()).toHaveTextContent('★');
  });

  it('direction と position の修飾クラスが付く', () => {
    const { container } = render(
      <SpeedDial label="操作" actions={actions} direction="down" position="top-right" />,
    );
    expect(container.firstElementChild).toHaveClass('rgu-speeddial--down', 'rgu-speeddial--top-right');
  });

  it('非制御: ボタンで開閉し、onOpenChange が呼ばれる', () => {
    const onOpenChange = vi.fn();
    render(<SpeedDial label="操作" actions={actions} onOpenChange={onOpenChange} />);
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('アクションを選ぶと onAction が呼ばれ、閉じて、フォーカスが開くボタンへ戻る', () => {
    const onAction = vi.fn();
    render(<SpeedDial label="操作" actions={actions} defaultOpen onAction={onAction} />);
    fireEvent.click(screen.getByRole('menuitem', { name: /コピー/ }));
    expect(onAction).toHaveBeenCalledWith('copy');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it('無効なアクションは選べない', () => {
    const onAction = vi.fn();
    render(<SpeedDial label="操作" actions={actions} defaultOpen onAction={onAction} />);
    fireEvent.click(screen.getByRole('menuitem', { name: /きょうゆう/ }));
    expect(onAction).not.toHaveBeenCalled();
  });

  it('Esc で閉じ、フォーカスが開くボタンへ戻る', () => {
    render(<SpeedDial label="操作" actions={actions} defaultOpen />);
    screen.getByRole('menuitem', { name: /コピー/ }).focus();
    fireEvent.keyDown(screen.getByRole('menuitem', { name: /コピー/ }), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it('上向き: ↑ でトリガーから遠ざかり、↓ で戻る（無効はとばす）', () => {
    render(<SpeedDial label="操作" actions={actions} defaultOpen />);
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: 'ArrowUp' });
    expect(screen.getByRole('menuitem', { name: /コピー/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(screen.getByRole('menuitem', { name: /いんさつ/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(screen.getByRole('menuitem', { name: /いんさつ/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name: /コピー/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(trigger()).toHaveFocus();
  });

  it('下向き: ↓ で遠ざかり、↑ で戻る', () => {
    render(<SpeedDial label="操作" actions={actions} defaultOpen direction="down" />);
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name: /コピー/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(trigger()).toHaveFocus();
  });

  it('閉じている間は矢印キーでも何も起きない', () => {
    render(<SpeedDial label="操作" actions={actions} />);
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: 'ArrowUp' });
    expect(trigger()).toHaveFocus();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('制御: 利用側が更新するまで開閉しない', () => {
    const onOpenChange = vi.fn();
    render(<SpeedDial label="操作" actions={actions} open={false} onOpenChange={onOpenChange} />);
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('制御: 利用側の状態更新で開く', () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return <SpeedDial label="操作" actions={actions} open={open} onOpenChange={setOpen} />;
    }
    render(<Host />);
    fireEvent.click(trigger());
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + fabCss + speedDialCss);
    render(
      <ThemeProvider>
        <SpeedDial label="操作" actions={actions} defaultOpen />
      </ThemeProvider>,
    );
    expect(resolveToken(trigger(), '--rgu-color-bg')).toBe('#1c1c40');
  });
});
