import { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CandlestickChart } from './CandlestickChart';
import type { CandlestickDatum } from './CandlestickChart';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const chartCss = readCss('components/candlestick-chart.css');

const data: CandlestickDatum[] = [
  { label: '1日', open: 10, high: 14, low: 8, close: 13 },
  { label: '2日', open: 13, high: 15, low: 9, close: 10 },
  { label: '3日', open: 10, high: 12, low: 10, close: 10 },
];

const plot = () => screen.getByRole('listbox');
const press = (key: string) => fireEvent.keyDown(plot(), { key });
const candles = (c: HTMLElement) => c.querySelectorAll('.rgu-candlestick__candle');

describe('CandlestickChart', () => {
  it('足の数だけローソクを描き、上げ・下げのクラスが付く', () => {
    const { container } = render(<CandlestickChart data={data} aria-label="株価" />);
    expect(container.firstElementChild).toHaveClass('rgu-candlestick');
    const all = candles(container);
    expect(all).toHaveLength(3);
    expect(all[0]).toHaveClass('rgu-candlestick__candle--up');
    expect(all[1]).toHaveClass('rgu-candlestick__candle--down');
    expect(all[2]).toHaveClass('rgu-candlestick__candle--up');
    expect(plot()).toHaveAccessibleName('株価');
  });

  it('高値・安値のひげと実体の位置が値に対応する（高い値ほど上）', () => {
    const { container } = render(<CandlestickChart data={data} />);
    const first = candles(container)[0]!;
    const wick = first.querySelector('.rgu-candlestick__wick')!;
    const y1 = Number(wick.getAttribute('y1'));
    const y2 = Number(wick.getAttribute('y2'));
    expect(y1).toBeLessThan(y2); // high 14 is on top, low 8 is below
    const body = first.querySelector('.rgu-candlestick__body')!;
    expect(Number(body.getAttribute('y'))).toBeGreaterThanOrEqual(y1);
  });

  it('始値と終値が同じでも実体が消えない', () => {
    const { container } = render(<CandlestickChart data={data} />);
    const body = candles(container)[2]!.querySelector('.rgu-candlestick__body')!;
    expect(Number(body.getAttribute('height'))).toBeGreaterThan(0);
  });

  it('各足を option として公開し、値を文章で読める', () => {
    render(<CandlestickChart data={data} />);
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent('1日 上げ 始値 10 高値 14 安値 8 終値 13');
    expect(options[1]).toHaveTextContent('下げ');
  });

  it('labels と formatValue で表示を差し替えられる', () => {
    render(
      <CandlestickChart
        data={data}
        labels={{ open: 'O', up: 'UP' }}
        formatValue={(n) => `#${n}`}
      />,
    );
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('1日 UP O #10');
  });

  it('縦軸の目盛りを ticks + 1 本描く', () => {
    const { container } = render(<CandlestickChart data={data} ticks={3} />);
    expect(container.querySelectorAll('.rgu-candlestick__tick')).toHaveLength(4);
  });

  it('データが空でも壊れない', () => {
    const { container } = render(<CandlestickChart data={[]} />);
    expect(candles(container)).toHaveLength(0);
    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });

  it('数値でない足は無視する', () => {
    const { container } = render(
      <CandlestickChart data={[...data, { label: '欠', open: NaN, high: 1, low: 1, close: 1 }]} />,
    );
    expect(candles(container)).toHaveLength(3);
  });

  describe('無効な足を挟んだときの添字は呼び出し側の data 基準', () => {
    const bad: CandlestickDatum = { label: '欠', open: NaN, high: 1, low: 1, close: 1 };
    const gapped = [data[0]!, bad, data[2]!]; // indexes 0, 1 (invalid), 2

    it('クリックで onValueChange が元の添字を返す', () => {
      const onValueChange = vi.fn();
      const { container } = render(<CandlestickChart data={gapped} onValueChange={onValueChange} />);
      expect(candles(container)).toHaveLength(2);
      fireEvent.click(candles(container)[1]!); // the candle for day 3
      expect(onValueChange).toHaveBeenCalledWith(2);
      expect(gapped[onValueChange.mock.calls[0]![0] as number]!.label).toBe('3日');
    });

    it('value は元の添字で選択状態を指す（無効な足の添字は未選択）', () => {
      const { rerender } = render(<CandlestickChart data={gapped} value={2} />);
      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(2);
      expect(options[1]).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText(/^3日/, { selector: '.rgu-candlestick__readout' })).toBeInTheDocument();
      rerender(<CandlestickChart data={gapped} value={1} />);
      expect(screen.getAllByRole('option').every((o) => o.getAttribute('aria-selected') === 'false')).toBe(true);
    });

    it('defaultValue も元の添字で効く', () => {
      render(<CandlestickChart data={gapped} defaultValue={2} />);
      expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    });

    it('キー移動は有効な足だけを辿り、元の添字を返す', () => {
      const onValueChange = vi.fn();
      render(<CandlestickChart data={gapped} onValueChange={onValueChange} />);
      press('ArrowRight');
      expect(onValueChange).toHaveBeenLastCalledWith(0);
      press('ArrowRight');
      expect(onValueChange).toHaveBeenLastCalledWith(2); // skip index 1
      press('ArrowLeft');
      expect(onValueChange).toHaveBeenLastCalledWith(0);
      press('End');
      expect(onValueChange).toHaveBeenLastCalledWith(2);
    });
  });

  it('listbox と option の間に仲介の role を挟まない（中間の ul は presentation）', () => {
    render(<CandlestickChart data={data} />);
    const middle = screen.getAllByRole('option')[0]!.parentElement!;
    expect(middle).toHaveAttribute('role', 'presentation');
    expect(middle.parentElement).toBe(plot());
  });

  it('非制御: クリックで選択され、読み出しと aria が変わる', () => {
    const onValueChange = vi.fn();
    const { container } = render(<CandlestickChart data={data} onValueChange={onValueChange} />);
    expect(screen.getAllByRole('option').every((o) => o.getAttribute('aria-selected') === 'false')).toBe(true);
    fireEvent.click(candles(container)[1]!);
    expect(onValueChange).toHaveBeenCalledWith(1);
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    expect(candles(container)[1]).toHaveClass('rgu-candlestick__candle--selected');
    expect(container.querySelector('.rgu-candlestick__readout')).toHaveTextContent('2日 下げ');
    expect(plot().getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1]!.id);
  });

  it('defaultValue で初期選択できる', () => {
    render(<CandlestickChart data={data} defaultValue={2} />);
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('制御: value に従い、クリックしても親が更新するまで変わらない', () => {
    const onValueChange = vi.fn();
    const { container } = render(<CandlestickChart data={data} value={0} onValueChange={onValueChange} />);
    fireEvent.click(candles(container)[2]!);
    expect(onValueChange).toHaveBeenCalledWith(2);
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'false');
  });

  it('制御: 親の state と連動する', () => {
    function Host() {
      const [v, setV] = useState<number | null>(null);
      return <CandlestickChart data={data} value={v} onValueChange={setV} />;
    }
    render(<Host />);
    press('ArrowRight');
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('キー操作: 矢印・Home・End で選択を動かし、端で止まる', () => {
    const onValueChange = vi.fn();
    render(<CandlestickChart data={data} onValueChange={onValueChange} />);
    press('ArrowRight');
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    press('ArrowRight');
    press('ArrowRight');
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    onValueChange.mockClear();
    press('ArrowRight');
    expect(onValueChange).not.toHaveBeenCalled();
    press('ArrowLeft');
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    press('Home');
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    press('End');
    expect(onValueChange).toHaveBeenLastCalledWith(2);
  });

  it('disabled: フォーカスできず、クリックでもキーでも選択されない', () => {
    const onValueChange = vi.fn();
    const { container } = render(<CandlestickChart data={data} disabled onValueChange={onValueChange} />);
    expect(plot()).toHaveAttribute('aria-disabled', 'true');
    expect(plot()).toHaveAttribute('tabindex', '-1');
    expect(container.firstElementChild).toHaveClass('rgu-candlestick--disabled');
    fireEvent.click(candles(container)[0]!);
    press('ArrowRight');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + chartCss);
    const { container } = render(
      <ThemeProvider>
        <CandlestickChart data={data} />
      </ThemeProvider>,
    );
    const root = container.querySelector('.rgu-candlestick') as HTMLElement;
    // The actual color references the existing gauge color (a var() chain is not resolved in jsdom, so check the referenced name).
    expect(resolveToken(root, '--rgu-chart-up')).toBe('var(--rgu-gauge-fill)');
    expect(resolveToken(root, '--rgu-chart-down')).toBe('var(--rgu-gauge-fill-danger)');
    // Tick lines use --rgu-chart-grid, shared with other charts (this theme defines it too).
    expect(resolveToken(root, '--rgu-chart-grid')).not.toBe('');
    expect(resolveToken(root, '--rgu-gauge-fill')).toBe('#43b04c');
  });

  it('全テーマに上げ・下げの実体色と共有の目盛り線トークンがある', () => {
    const themes = [
      'azure-16', 'classic-16', 'classic-8', 'crayon-16', 'cream-16', 'crimson-16', 'mecha-8', 'midnight-16',
      'gothic-16', 'mist-16', 'mono-4', 'onyx-16', 'panel-16', 'pastel-16', 'phosphor-16', 'pop-16', 'royal-16', 'signal-16', 'velocity-16', 'vivid-16',
    ];
    for (const name of themes) {
      const css = readCss(`themes/${name}.css`);
      for (const token of ['--rgu-chart-up', '--rgu-chart-down']) {
        expect(css.match(new RegExp(`^\\s*${token}:`, 'gm')), `${name} ${token}`).toHaveLength(1);
      }
      // Tick lines use the shared token. Do not define it twice within a theme.
      expect(css.match(/^\s*--rgu-chart-grid:/gm), `${name} --rgu-chart-grid`).toHaveLength(1);
    }
  });
});
