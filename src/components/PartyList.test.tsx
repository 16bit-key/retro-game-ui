import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { PartyList } from './PartyList';
import type { PartyMember } from './PartyList';

const members: PartyMember[] = [
  { value: 'a', name: 'ゆうしゃ', level: 12, hp: 30, maxHp: 40, icon: <span data-testid="ic" /> },
  { value: 'b', name: 'せんし', level: 11, hp: 5, maxHp: 50, disabled: true },
  { value: 'c', name: 'まほうつかい', level: 10, hp: 14, maxHp: 40, statuses: ['どく', 'まひ'] },
  { value: 'd', name: 'そうりょ', level: 9, hp: 20, maxHp: 20 },
];

const selected = () => screen.getAllByRole('option').filter((el) => el.getAttribute('aria-selected') === 'true');

describe('PartyList', () => {
  it('listbox と option を描画し、行に名前・レベル・HP・状態が出る', () => {
    render(<PartyList members={members} defaultValue="a" />);
    expect(screen.getByRole('listbox')).toHaveClass('rgu-party-list');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveTextContent('ゆうしゃ');
    expect(options[0]).toHaveTextContent('Lv12');
    expect(options[0]).toHaveTextContent('30 / 40');
    expect(screen.getByTestId('ic').parentElement).toHaveClass('rgu-party-list__icon');
    expect(options[2]).toHaveTextContent('どく');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(options[1]).toHaveAttribute('aria-disabled', 'true');
  });

  it('HP ミニバーは割合に応じた tone になり、数値と一致する', () => {
    render(<PartyList members={members} />);
    const bars = screen.getAllByRole('progressbar');
    expect(bars[0]).toHaveClass('rgu-gauge--normal');
    expect(bars[1]).toHaveClass('rgu-gauge--danger');
    expect(bars[2]).toHaveClass('rgu-gauge--warning');
    expect(bars[3]).toHaveClass('rgu-gauge--normal');
    expect(bars[0]).toHaveAttribute('aria-valuenow', '30');
    expect(bars[0]).toHaveAttribute('aria-valuemax', '40');
  });

  it('非制御: 矢印キーで無効行を飛ばして移動し onValueChange が呼ばれる。端では止まる', () => {
    const onValueChange = vi.fn();
    render(<PartyList members={members} defaultValue="a" onValueChange={onValueChange} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    expect(selected()[0]).toHaveTextContent('まほうつかい');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(selected()[0]).toHaveTextContent('そうりょ');
    expect(onValueChange).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(onValueChange).toHaveBeenLastCalledWith('c');
  });

  it('未選択から ArrowDown で先頭、ArrowUp で末尾の有効行へ', () => {
    const { unmount } = render(<PartyList members={members} />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(selected()[0]).toHaveTextContent('ゆうしゃ');
    unmount();
    render(<PartyList members={members} />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowUp' });
    expect(selected()[0]).toHaveTextContent('そうりょ');
  });

  it('Enter／Space で onSelect、無効行や未選択では呼ばれない', () => {
    const onSelect = vi.fn();
    render(<PartyList members={members} defaultValue="c" onSelect={onSelect} />);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'Enter' });
    expect(onSelect).toHaveBeenLastCalledWith('c');
    fireEvent.keyDown(list, { key: ' ' });
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('未選択で Enter しても onSelect は呼ばれない', () => {
    const onSelect = vi.fn();
    render(<PartyList members={members} onSelect={onSelect} />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('クリックで選択して確定する。無効行は反応しない', () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    render(<PartyList members={members} onValueChange={onValueChange} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('せんし'));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('そうりょ'));
    expect(onValueChange).toHaveBeenLastCalledWith('d');
    expect(onSelect).toHaveBeenLastCalledWith('d');
    expect(selected()[0]).toHaveTextContent('そうりょ');
  });

  it('制御: value が選択を決め、利用側が更新しないと動かない', () => {
    const onValueChange = vi.fn();
    render(<PartyList members={members} value="a" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    expect(selected()[0]).toHaveTextContent('ゆうしゃ');
  });

  it('制御: 利用側の state で更新すると反映される', () => {
    function Host() {
      const [v, setV] = useState('a');
      return <PartyList members={members} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    expect(selected()[0]).toHaveTextContent('まほうつかい');
  });

  it('aria-activedescendant が選択行を指し、フォーカスできる', () => {
    render(<PartyList members={members} defaultValue="c" />);
    const list = screen.getByRole('listbox');
    const active = list.getAttribute('aria-activedescendant');
    expect(active).toBeTruthy();
    expect(document.getElementById(active as string)).toHaveTextContent('まほうつかい');
    expect(list).toHaveAttribute('tabindex', '0');
  });

  it('メンバーが空でも壊れない', () => {
    render(<PartyList members={[]} />);
    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });
});
