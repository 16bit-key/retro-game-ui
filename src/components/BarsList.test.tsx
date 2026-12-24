import { render, screen, within } from '@testing-library/react';
import { BarsList } from './BarsList';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const barsCss = readCss('components/bars-list.css');

const items = [
  { name: 'A', value: 50 },
  { name: 'B', value: 25 },
];
const fillOf = (m: HTMLElement) => m.querySelector('.rgu-bars-list__fill') as HTMLElement;

describe('BarsList', () => {
  it('項目ごとに名前・meter・値を描画する', () => {
    render(<BarsList items={items} aria-label="一覧" />);
    expect(screen.getByRole('list', { name: '一覧' })).toHaveClass('rgu-bars-list');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const meter = screen.getByRole('meter', { name: 'A' });
    expect(meter).toHaveAttribute('aria-valuenow', '50');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(screen.getByText('50')).toHaveClass('rgu-bars-list__value');
  });

  it('max 省略時は最大値が基準になる', () => {
    render(<BarsList items={items} />);
    expect(fillOf(screen.getByRole('meter', { name: 'A' })).style.width).toBe('100%');
    expect(fillOf(screen.getByRole('meter', { name: 'B' })).style.width).toBe('50%');
    expect(screen.getByRole('meter', { name: 'A' })).toHaveAttribute('aria-valuemax', '50');
  });

  it('max 指定で割合が変わり、超過分は丸める', () => {
    render(<BarsList items={[...items, { name: 'C', value: 500 }]} max={100} />);
    expect(fillOf(screen.getByRole('meter', { name: 'A' })).style.width).toBe('50%');
    expect(fillOf(screen.getByRole('meter', { name: 'C' })).style.width).toBe('100%');
    expect(screen.getByRole('meter', { name: 'C' })).toHaveAttribute('aria-valuenow', '100');
  });

  it('負・非数は 0 として扱い、全て 0 なら割合 0', () => {
    render(
      <BarsList
        items={[
          { name: 'N', value: -5 },
          { name: 'X', value: Number.NaN },
        ]}
      />,
    );
    expect(fillOf(screen.getByRole('meter', { name: 'N' })).style.width).toBe('0%');
    expect(fillOf(screen.getByRole('meter', { name: 'X' })).style.width).toBe('0%');
    expect(screen.getByRole('meter', { name: 'N' })).toHaveAttribute('aria-valuemax', '0');
  });

  it('max が 0 以下なら割合 0', () => {
    render(<BarsList items={items} max={0} />);
    expect(fillOf(screen.getByRole('meter', { name: 'A' })).style.width).toBe('0%');
  });

  it('空の一覧でも壊れない', () => {
    render(<BarsList items={[]} aria-label="空" />);
    expect(screen.getByRole('list', { name: '空' })).toBeEmptyDOMElement();
  });

  it('showValue=false で値を隠し、formatValue で整形できる', () => {
    const { rerender } = render(<BarsList items={items} showValue={false} />);
    expect(document.querySelector('.rgu-bars-list__value')).toBeNull();
    rerender(<BarsList items={items} formatValue={(v) => `${v}体`} />);
    expect(screen.getByText('50体')).toBeInTheDocument();
  });

  it('tone は一覧全体と項目ごとに指定できる', () => {
    render(
      <BarsList
        tone="warning"
        items={[
          { name: 'A', value: 1 },
          { name: 'B', value: 2, tone: 'danger' },
        ]}
      />,
    );
    const [a, b] = screen.getAllByRole('listitem') as [HTMLElement, HTMLElement];
    expect(a).toHaveClass('rgu-bars-list__item--warning');
    expect(b).toHaveClass('rgu-bars-list__item--danger');
    expect(within(b).getByRole('meter')).toBeInTheDocument();
  });

  it('同名の項目でも key 指定で名前の紐づけが衝突しない', () => {
    render(
      <BarsList
        items={[
          { key: 'x', name: '同じ', value: 1 },
          { key: 'y', name: '同じ', value: 2 },
        ]}
      />,
    );
    expect(screen.getAllByRole('meter', { name: '同じ' })).toHaveLength(2);
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + barsCss);
    render(
      <ThemeProvider>
        <BarsList items={items} aria-label="t" />
      </ThemeProvider>,
    );
    const meter = screen.getByRole('meter', { name: 'A' });
    expect(resolveToken(meter, '--rgu-gauge-fill')).toBe('#43b04c');
    expect(resolveToken(meter, '--rgu-gauge-track')).toBe('#10101e');
  });
});
