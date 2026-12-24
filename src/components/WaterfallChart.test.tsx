import { render, screen, within } from '@testing-library/react';
import { WaterfallChart } from './WaterfallChart';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const classic16 = readCss('themes/classic-16.css');
const waterfallCss = readCss('components/waterfall-chart.css');

const items = [
  { label: '前期', value: 100 },
  { label: '売上', value: 50 },
  { label: '費用', value: -30 },
  { label: '今期', total: true },
];

const barOf = (item: HTMLElement) => item.querySelector('.rgu-waterfall__bar') as HTMLElement;
const rows = () => screen.getAllByRole('listitem') as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
const pair = () => screen.getAllByRole('listitem') as [HTMLElement, HTMLElement];

describe('WaterfallChart', () => {
  it('list として項目数ぶんの listitem を描く', () => {
    render(<WaterfallChart items={items} aria-label="収支" />);
    const list = screen.getByRole('list', { name: '収支' });
    expect(list).toHaveClass('rgu-waterfall');
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
  });

  it('増加・減少・合計で棒のクラスが分かれる', () => {
    render(<WaterfallChart items={items} />);
    const [a, b, c, d] = rows();
    expect(barOf(a)).toHaveClass('rgu-waterfall__bar--increase');
    expect(barOf(b)).toHaveClass('rgu-waterfall__bar--increase');
    expect(barOf(c)).toHaveClass('rgu-waterfall__bar--decrease');
    expect(barOf(d)).toHaveClass('rgu-waterfall__bar--total');
  });

  it('合計棒は累計（total の value は無視）を表示し、増減は符号を付けて表示する', () => {
    render(<WaterfallChart items={[...items.slice(0, 3), { label: '計', value: 999, total: true }]} />);
    const [a, b, c, d] = rows();
    expect(within(a).getByText('+100')).toHaveClass('rgu-waterfall__value');
    expect(within(b).getByText('+50')).toBeInTheDocument();
    expect(within(c).getByText('-30')).toBeInTheDocument();
    expect(within(d).getByText('120')).toBeInTheDocument();
    expect(barOf(d).style.bottom).toBe('0%');
  });

  it('棒の位置と高さは累計から割合で決まる', () => {
    render(<WaterfallChart items={[{ label: 'a', value: 100 }, { label: 'b', value: -50 }]} />);
    const [a, b] = pair();
    expect(barOf(a).style.bottom).toBe('0%');
    expect(barOf(a).style.height).toBe('100%');
    expect(barOf(b).style.bottom).toBe('50%');
    expect(barOf(b).style.height).toBe('50%');
  });

  it('負の累計があれば零の線が持ち上がる', () => {
    render(<WaterfallChart items={[{ label: 'a', value: -50 }, { label: 'b', value: 50 }, { label: 'c', value: 50 }]} />);
    const [a] = pair();
    expect(barOf(a).style.bottom).toBe('0%');
    expect(barOf(a).style.height).toBe('50%');
    expect((a.querySelector('.rgu-waterfall__axis') as HTMLElement).style.bottom).toBe('50%');
  });

  it('連結線は最後の項目以外に付く', () => {
    render(<WaterfallChart items={items} />);
    expect(document.querySelectorAll('.rgu-waterfall__connector')).toHaveLength(3);
  });

  it('formatValue で表示を差し替えられ、合計かどうかが渡る', () => {
    render(<WaterfallChart items={items} formatValue={(v, t) => `${t ? '計' : '差'}${v}円`} />);
    expect(screen.getByText('差50円')).toBeInTheDocument();
    expect(screen.getByText('計120円')).toBeInTheDocument();
  });

  it('空・非数の値でも壊れない', () => {
    render(<WaterfallChart items={[]} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    render(<WaterfallChart items={[{ label: 'x', value: Number.NaN }]} />);
    expect(barOf(screen.getByRole('listitem'))).toHaveStyle({ height: '0%' });
  });

  it('棒は支援技術から隠し、値と名前は文字として残る', () => {
    render(<WaterfallChart items={items} />);
    const [, b] = rows();
    expect(b.querySelector('.rgu-waterfall__plot')).toHaveAttribute('aria-hidden', 'true');
    expect(b).toHaveTextContent('売上');
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + waterfallCss);
    render(
      <ThemeProvider>
        <WaterfallChart items={items} />
      </ThemeProvider>,
    );
    const list = screen.getByRole('list');
    expect(resolveToken(list, '--rgu-waterfall-increase')).toBe('#43b04c');
    expect(resolveToken(list, '--rgu-waterfall-decrease')).toBe('#e2483a');
    expect(resolveToken(list, '--rgu-waterfall-total')).toBe('#4a6fd4');
  });

  it('全テーマに増加・減少・合計の棒色が定義され、背景色（--rgu-color-bg）と同値でなく、互いにも異なる', () => {
    const files = readdirSync(join(process.cwd(), 'src/styles/themes')).filter((f) => f.endsWith('.css'));
    expect(files.length).toBeGreaterThanOrEqual(14);
    const value = (css: string, name: string) =>
      css.match(new RegExp(name + '\\s*:\\s*([^;]+);'))?.[1]?.trim();
    for (const file of files) {
      const css = readCss('themes/' + file).replace(/\/\*[\s\S]*?\*\//g, '');
      const inc = value(css, '--rgu-waterfall-increase');
      const dec = value(css, '--rgu-waterfall-decrease');
      const tot = value(css, '--rgu-waterfall-total');
      const bg = value(css, '--rgu-color-bg');
      for (const v of [inc, dec, tot]) {
        expect(v, file).toBeTruthy();
        expect(v, file).not.toBe(bg);
      }
      expect(new Set([inc, dec, tot]).size, file).toBe(3);
    }
  });

  it('内枠幅 0 のテーマでも、軸・連結線・棒の枠・空の棒が 外枠幅（--rgu-border-width）を下回らない', () => {
    const rules = waterfallCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules).not.toMatch(/(?<!max\()var\(--rgu-border-inner-width\)(?!,)/);
    expect(rules).toMatch(/min-height:\s*max\(var\(--rgu-border-inner-width\),\s*var\(--rgu-border-width\)\)/);
  });

  it('差が 0 や非数の項目も棒の要素は残る', () => {
    render(<WaterfallChart items={[{ label: 'a', value: 0 }, { label: 'b', value: Number.NaN }]} />);
    const [a, b] = pair();
    expect(barOf(a)).toBeInTheDocument();
    expect(barOf(b)).toBeInTheDocument();
  });
});
