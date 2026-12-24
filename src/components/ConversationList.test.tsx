import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ConversationList } from './ConversationList';
import type { ConversationItem } from './ConversationList';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const listCss = readCss('components/conversation-list.css');

const items: ConversationItem[] = [
  { value: 'a', label: '宿屋', description: 'おやすみなさい', meta: '12:40', unread: 3 },
  { value: 'b', label: '昔の仲間', disabled: true },
  { value: 'c', label: '受付', description: '依頼があります', unread: 0 },
  { value: 'd', label: '鍛冶屋' },
];

const selected = () => screen.getAllByRole('option').filter((el) => el.getAttribute('aria-selected') === 'true');

describe('ConversationList', () => {
  it('listbox と option を描画し、題名・抜粋・補足・未読件数を出す', () => {
    render(<ConversationList items={items} defaultValue="a" />);
    expect(screen.getByRole('listbox')).toHaveClass('rgu-conversation-list');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveTextContent('宿屋');
    expect(options[0]).toHaveTextContent('おやすみなさい');
    expect(options[0]).toHaveTextContent('12:40');
    expect(screen.getByLabelText('未読 3 件')).toHaveTextContent('3');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(options[1]).toHaveAttribute('aria-disabled', 'true');
  });

  it('未読が 0 または未指定のときは件数札を出さない', () => {
    render(<ConversationList items={items} />);
    expect(screen.getAllByLabelText(/未読/)).toHaveLength(1);
  });

  it('非制御: 矢印キーで無効項目を飛ばして移動し、端ではループしない', () => {
    const onValueChange = vi.fn();
    render(<ConversationList items={items} defaultValue="a" onValueChange={onValueChange} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    expect(selected()[0]).toHaveTextContent('受付');
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    onValueChange.mockClear();
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Home／End で先頭・末尾の有効な会話へ移動する', () => {
    const onValueChange = vi.fn();
    render(<ConversationList items={items} defaultValue="c" onValueChange={onValueChange} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'End' });
    expect(onValueChange).toHaveBeenLastCalledWith('d');
    fireEvent.keyDown(list, { key: 'Home' });
    expect(onValueChange).toHaveBeenLastCalledWith('a');
  });

  it('aria-activedescendant が選択中の項目を指す', () => {
    render(<ConversationList items={items} defaultValue="c" />);
    const id = screen.getByRole('listbox').getAttribute('aria-activedescendant');
    expect(document.getElementById(id!)).toHaveTextContent('受付');
  });

  it('Enter／Space とクリックで onSelect。無効項目では呼ばれない', () => {
    const onSelect = vi.fn();
    render(<ConversationList items={items} defaultValue="c" onSelect={onSelect} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'Enter' });
    expect(onSelect).toHaveBeenLastCalledWith('c');
    fireEvent.keyDown(list, { key: ' ' });
    expect(onSelect).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByText('昔の仲間'));
    expect(onSelect).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByText('鍛冶屋'));
    expect(onSelect).toHaveBeenLastCalledWith('d');
    expect(selected()[0]).toHaveTextContent('鍛冶屋');
  });

  it('制御: value が持ち主で、変更は onValueChange 経由でのみ反映される', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<ConversationList items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    expect(selected()[0]).toHaveTextContent('宿屋');
    rerender(<ConversationList items={items} value="c" onValueChange={onValueChange} />);
    expect(selected()[0]).toHaveTextContent('受付');
  });

  it('制御コンポーネントとして状態を持つ親から使える', () => {
    function Host() {
      const [v, setV] = useState('a');
      return <ConversationList items={items} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByText('鍛冶屋'));
    expect(selected()[0]).toHaveTextContent('鍛冶屋');
  });

  it('onKeyDown を渡せて、preventDefault すると既定の移動をしない', () => {
    const onValueChange = vi.fn();
    render(
      <ConversationList
        items={items}
        defaultValue="a"
        onValueChange={onValueChange}
        onKeyDown={(e) => e.preventDefault()}
      />,
    );
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('className と任意の属性を渡せる', () => {
    render(<ConversationList items={items} className="extra" aria-label="会話" />);
    const list = screen.getByRole('listbox', { name: '会話' });
    expect(list).toHaveClass('rgu-conversation-list', 'extra');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + listCss);
    render(
      <ThemeProvider>
        <ConversationList items={items} defaultValue="a" />
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getByRole('listbox'), '--rgu-cursor-color')).toBe('#d9a441');
  });
});
