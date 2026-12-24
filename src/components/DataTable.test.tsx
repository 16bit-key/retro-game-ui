import { fireEvent, render, screen, within } from '@testing-library/react';
import { DataTable } from './DataTable';
import type { DataTableColumn } from './DataTable';

const columns: DataTableColumn[] = [
  { key: 'name', header: 'なまえ', sortable: true },
  { key: 'level', header: 'レベル', align: 'right', sortable: true },
  { key: 'job', header: 'しょくぎょう' },
];
const rows = [
  { id: 'a', name: 'ゆうしゃ', level: 12, job: 'せんし' },
  { id: 'b', name: 'まほう', level: 3, job: 'まどうし' },
  { id: 'c', name: 'そうりょ', level: 20, job: 'そうりょ' },
];

const bodyNames = () =>
  within(screen.getAllByRole('rowgroup')[1]!)
    .getAllByRole('row')
    .map((r) => within(r).getAllByRole('cell').slice(-3)[0]!.textContent);

describe('DataTable', () => {
  it('表・見出し・行を描画する', () => {
    const { container } = render(<DataTable columns={columns} rows={rows} caption="なかま" />);
    expect(container.firstElementChild).toHaveClass('rgu-data-table');
    expect(screen.getByRole('table')).toHaveAccessibleName('なかま');
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
    expect(bodyNames()).toEqual(['ゆうしゃ', 'まほう', 'そうりょ']);
  });

  it('並べ替え: なし→昇順→降順→なし と巡り、aria-sort と onSortChange が追随する', () => {
    const onSortChange = vi.fn();
    render(<DataTable columns={columns} rows={rows} onSortChange={onSortChange} />);
    const header = screen.getByRole('columnheader', { name: 'レベル' });
    expect(header).toHaveAttribute('aria-sort', 'none');
    expect(screen.getByRole('columnheader', { name: 'しょくぎょう' })).not.toHaveAttribute('aria-sort');
    const button = within(header).getByRole('button');

    fireEvent.click(button);
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyNames()).toEqual(['まほう', 'ゆうしゃ', 'そうりょ']);
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'level', direction: 'asc' });

    fireEvent.click(button);
    expect(header).toHaveAttribute('aria-sort', 'descending');
    expect(bodyNames()).toEqual(['そうりょ', 'ゆうしゃ', 'まほう']);

    fireEvent.click(button);
    expect(header).toHaveAttribute('aria-sort', 'none');
    expect(bodyNames()).toEqual(['ゆうしゃ', 'まほう', 'そうりょ']);
    expect(onSortChange).toHaveBeenLastCalledWith(null);
  });

  it('並べ替えの制御モード: 利用側が渡した sort に従い、クリックでは自動で変わらない', () => {
    const onSortChange = vi.fn();
    render(
      <DataTable columns={columns} rows={rows} sort={{ key: 'level', direction: 'desc' }} onSortChange={onSortChange} />,
    );
    expect(bodyNames()).toEqual(['そうりょ', 'ゆうしゃ', 'まほう']);
    fireEvent.click(within(screen.getByRole('columnheader', { name: 'レベル' })).getByRole('button'));
    expect(onSortChange).toHaveBeenCalledWith(null);
    expect(bodyNames()).toEqual(['そうりょ', 'ゆうしゃ', 'まほう']);
  });

  it('行選択: チェックで選択が変わり、全選択は中間状態を経て切り替わる', () => {
    const onSelectedChange = vi.fn();
    render(<DataTable columns={columns} rows={rows} rowKey="id" selectable onSelectedChange={onSelectedChange} />);
    const rowChecks = screen.getAllByRole('checkbox', { name: 'この行を選ぶ' });
    const all = screen.getByRole('checkbox', { name: 'このページをすべて選ぶ' });

    fireEvent.click(rowChecks[1]!);
    expect(onSelectedChange).toHaveBeenLastCalledWith(['b']);
    expect(rowChecks[1]).toBeChecked();
    expect((all as HTMLInputElement).indeterminate).toBe(true);
    expect(screen.getAllByRole('row')[2]).toHaveAttribute('data-selected', 'true');

    fireEvent.click(all);
    expect(onSelectedChange).toHaveBeenLastCalledWith(['b', 'a', 'c']);
    expect(all).toBeChecked();

    fireEvent.click(all);
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it('選択の制御モード: selected が表示を決める', () => {
    render(<DataTable columns={columns} rows={rows} rowKey="id" selectable selected={['c']} />);
    const rowChecks = screen.getAllByRole('checkbox', { name: 'この行を選ぶ' });
    expect(rowChecks.map((c) => (c as HTMLInputElement).checked)).toEqual([false, false, true]);
  });

  it('ページング: pageSize ごとに行を分け、前後ボタンで移る', () => {
    const onPageChange = vi.fn();
    render(<DataTable columns={columns} rows={rows} pageSize={2} onPageChange={onPageChange} />);
    expect(bodyNames()).toEqual(['ゆうしゃ', 'まほう']);
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '前のページ' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: '次のページ' }));
    expect(bodyNames()).toEqual(['そうりょ']);
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '次のページ' })).toBeDisabled();
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('pageSize が無ければページ送りを出さない。ページは範囲内に収める', () => {
    const { rerender } = render(<DataTable columns={columns} rows={rows} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    rerender(<DataTable columns={columns} rows={rows} pageSize={2} page={9} />);
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
  });
});
