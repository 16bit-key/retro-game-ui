import { render, screen, within } from '@testing-library/react';
import { Heatmap } from './Heatmap';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const heatmapCss = readCss('components/heatmap.css');

const columns = ['1月', '2月', '3月'];
const rows = ['2025', '2026'];
const values = [
  [0, 10, 20],
  [40, null, 30],
];

const cells = () => Array.from(document.querySelectorAll<HTMLElement>('.rgu-heatmap__cell'));

describe('Heatmap', () => {
  it('table として描画し、列見出し・行見出しに scope を付ける', () => {
    render(<Heatmap columns={columns} rows={rows} values={values} aria-label="件数" />);
    const table = screen.getByRole('table', { name: '件数' });
    expect(table).toHaveClass('rgu-heatmap');
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(columns);
    expect(within(table).getAllByRole('rowheader').map((h) => h.textContent)).toEqual(rows);
  });

  it('値を 5 段階（0〜4）の濃淡へ振り分ける', () => {
    render(<Heatmap columns={columns} rows={rows} values={values} />);
    // Min 0, max 40: 0→0, 10→1, 20→2, 30→3, 40→4
    expect(cells().map((c) => c.getAttribute('data-level'))).toEqual(['0', '1', '2', '4', null, '3']);
    expect(cells()[3]).toHaveClass('rgu-heatmap__cell--level-4');
  });

  it('値の無いセルは「データなし」として段階を持たない', () => {
    render(<Heatmap columns={columns} rows={rows} values={[[1, undefined, Number.NaN], []]} />);
    const empty = cells().filter((c) => c.classList.contains('rgu-heatmap__cell--empty'));
    expect(empty).toHaveLength(5);
    empty.forEach((c) => expect(c).not.toHaveAttribute('data-level'));
  });

  it('min／max で濃淡の範囲を指定でき、範囲外は端の段階に丸める', () => {
    render(<Heatmap columns={['a', 'b']} rows={['x']} values={[[5, 500]]} min={10} max={100} />);
    expect(cells().map((c) => c.getAttribute('data-level'))).toEqual(['0', '4']);
  });

  it('全て同じ値のときは範囲が無いので 4、全て 0 なら 0', () => {
    const { rerender } = render(<Heatmap columns={['a']} rows={['x']} values={[[7]]} />);
    expect(cells()[0]).toHaveAttribute('data-level', '4');
    rerender(<Heatmap columns={['a']} rows={['x']} values={[[0]]} />);
    expect(cells()[0]).toHaveAttribute('data-level', '0');
  });

  it('formatValue で表示を変え、title に行・列・値を持つ', () => {
    render(<Heatmap columns={columns} rows={rows} values={values} formatValue={(v) => `${v}件`} />);
    expect(screen.getByText('40件')).toBeInTheDocument();
    expect(cells()[3]).toHaveAttribute('title', '2026 1月: 40');
  });

  it('showValues=false では値を見せず、読み上げ用の文だけ残す', () => {
    render(<Heatmap columns={columns} rows={rows} values={values} showValues={false} />);
    expect(screen.queryByText('40')).toBeNull();
    expect(screen.getByText('2026 1月: 40')).toHaveClass('rgu-heatmap__sr');
  });

  it('caption を表示する', () => {
    render(<Heatmap columns={columns} rows={rows} values={values} caption="取り込み件数" />);
    expect(screen.getByText('取り込み件数')).toHaveClass('rgu-heatmap__caption');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + heatmapCss);
    render(
      <ThemeProvider>
        <Heatmap columns={columns} rows={rows} values={values} />
      </ThemeProvider>,
    );
    const table = screen.getByRole('table');
    expect(resolveToken(table, '--rgu-heatmap-level-0')).toBe('#2c2c55');
    expect(resolveToken(table, '--rgu-heatmap-level-4')).toBe('#0d3d1a');
    expect(resolveToken(table, '--rgu-heatmap-text-strong')).toBe('#ffffff');
  });
});
