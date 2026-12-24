import { render, screen, within } from '@testing-library/react';
import { Table } from './Table';
import type { TableColumn } from './Table';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const tableCss = readCss('components/table.css');

const columns: TableColumn[] = [
  { key: 'name', header: 'なまえ' },
  { key: 'lv', header: 'レベル', align: 'right' },
  { key: 'job', header: 'しょくぎょう', align: 'center' },
];
const rows = [
  { name: 'ゆうしゃ', lv: 12, job: 'せんし' },
  { name: 'まほうつかい', lv: 9, job: 'まどうし' },
];

describe('Table', () => {
  it('table.rgu-table に見出し行（scope="col"）と本体行を描画する', () => {
    render(<Table columns={columns} rows={rows} />);
    const table = screen.getByRole('table');
    expect(table).toHaveClass('rgu-table');
    const headers = screen.getAllByRole('columnheader');
    expect(headers).toHaveLength(3);
    headers.forEach((th) => expect(th).toHaveAttribute('scope', 'col'));
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(within(table).getByText('ゆうしゃ')).toBeInTheDocument();
    expect(within(table).getByText('12')).toBeInTheDocument();
  });

  it('caption があるときだけ <caption> を出す', () => {
    const { rerender } = render(<Table columns={columns} rows={rows} />);
    expect(document.querySelector('caption')).toBeNull();
    rerender(<Table columns={columns} rows={rows} caption="パーティ" />);
    expect(screen.getByText('パーティ').tagName).toBe('CAPTION');
  });

  it('align は th・td 共通の修飾クラスになる（left は無印）', () => {
    render(<Table columns={columns} rows={rows} />);
    const [name, lv, job] = screen.getAllByRole('columnheader');
    expect(name).not.toHaveClass('rgu-table__cell--left');
    expect(name?.className).toBe('');
    expect(lv).toHaveClass('rgu-table__cell--right');
    expect(job).toHaveClass('rgu-table__cell--center');
    const cells = screen.getAllByRole('cell');
    expect(cells[1]).toHaveClass('rgu-table__cell--right');
    expect(cells[2]).toHaveClass('rgu-table__cell--center');
  });

  it('行に無いキーは空セルになり、追加の属性は table に渡る', () => {
    render(<Table columns={columns} rows={[{ name: 'x' }]} aria-label="一覧" className="extra" />);
    const table = screen.getByRole('table', { name: '一覧' });
    expect(table).toHaveClass('rgu-table', 'extra');
    expect(screen.getAllByRole('cell')[1]).toBeEmptyDOMElement();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + tableCss);
    render(
      <ThemeProvider>
        <Table columns={columns} rows={rows} />
      </ThemeProvider>,
    );
    const table = screen.getByRole('table');
    expect(resolveToken(table, '--rgu-color-bg-alt')).toBe('#282852');
    expect(resolveToken(table, '--rgu-border-inner-color')).toBe('#f6f3e9');
  });
});
