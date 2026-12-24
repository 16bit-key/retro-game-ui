import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Tabs } from './Tabs';
import type { TabItem } from './Tabs';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const tabsCss = readCss('components/tabs.css');

const items: TabItem[] = [
  { value: 'a', label: 'ステータス', content: '本文A' },
  { value: 'b', label: 'そうび', content: '本文B', disabled: true },
  { value: 'c', label: 'どうぐ', content: '本文C' },
  { value: 'd', label: 'せってい', content: '本文D' },
];

const selectedTab = () => screen.getAllByRole('tab').find((el) => el.getAttribute('aria-selected') === 'true');

describe('Tabs', () => {
  it('tablist・tab・tabpanel を描画し、選択中のタブの内容だけ出す', () => {
    const { container } = render(<Tabs items={items} defaultValue="a" />);
    expect(container.firstElementChild).toHaveClass('rgu-tabs');
    expect(screen.getByRole('tablist')).toHaveClass('rgu-tabs__list');
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('本文A');
    expect(screen.queryByText('本文C')).toBeNull();
  });

  it('無効タブに disabled が付き、tab と panel が id で相互に結ばれる', () => {
    render(<Tabs items={items} defaultValue="c" />);
    expect(screen.getByRole('tab', { name: 'そうび' })).toBeDisabled();
    const tab = screen.getByRole('tab', { name: 'どうぐ' });
    const panel = screen.getByRole('tabpanel');
    expect(tab.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
    expect(panel).toHaveAccessibleName('どうぐ');
  });

  it('roving tabindex: 選択中だけ 0、他は -1', () => {
    render(<Tabs items={items} defaultValue="c" />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual(['-1', '-1', '0', '-1']);
  });

  it('defaultValue が無いときは先頭の有効タブが選択される', () => {
    render(<Tabs items={items} />);
    expect(selectedTab()).toHaveTextContent('ステータス');
  });

  it('非制御: 矢印キーで無効タブを飛ばして移動し onValueChange が呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} defaultValue="a" onValueChange={onValueChange} />);
    const list = screen.getByRole('tablist');
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    expect(selectedTab()).toHaveTextContent('どうぐ');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('本文C');
    expect(screen.getByRole('tab', { name: 'どうぐ' })).toHaveFocus();
    fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    expect(selectedTab()).toHaveTextContent('ステータス');
  });

  it('端ではループせず止まる（onValueChange も呼ばれない）', () => {
    const onValueChange = vi.fn();
    const { unmount } = render(<Tabs items={items} defaultValue="d" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
    render(<Tabs items={items} defaultValue="a" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowLeft' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Home／End で先頭・末尾の有効タブへ移る', () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} defaultValue="c" onValueChange={onValueChange} />);
    const list = screen.getByRole('tablist');
    fireEvent.keyDown(list, { key: 'End' });
    expect(onValueChange).toHaveBeenLastCalledWith('d');
    fireEvent.keyDown(list, { key: 'Home' });
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    expect(selectedTab()).toHaveTextContent('ステータス');
  });

  it('クリックで選択し onValueChange が呼ばれる。無効タブはクリックしても選択されない', () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} defaultValue="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('tab', { name: 'せってい' }));
    expect(onValueChange).toHaveBeenCalledWith('d');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('本文D');
    onValueChange.mockClear();
    fireEvent.click(screen.getByRole('tab', { name: 'そうび' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('制御: 利用側が更新するまで選択は変わらない', () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('tab', { name: 'どうぐ' }));
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(selectedTab()).toHaveTextContent('ステータス');
  });

  it('制御: 利用側の状態更新で選択が移る', () => {
    function Host() {
      const [v, setV] = useState('a');
      return <Tabs items={items} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(screen.getByRole('tabpanel')).toHaveTextContent('本文C');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + tabsCss);
    render(
      <ThemeProvider>
        <Tabs items={items} defaultValue="a" />
      </ThemeProvider>,
    );
    const tab = screen.getByRole('tab', { name: 'ステータス' });
    expect(resolveToken(tab, '--rgu-color-bg')).toBe('#1c1c40');
    expect(resolveToken(tab, '--rgu-color-text-muted')).toBe('#aca8c8');
  });
});
