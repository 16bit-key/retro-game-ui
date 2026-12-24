import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Slider } from './Slider';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const sliderCss = readCss('components/slider.css');

describe('Slider', () => {
  it('role=slider のつまみに min／max／現在値と名前を持つ', () => {
    const { container } = render(<Slider label="おんりょう" defaultValue={40} />);
    expect(container.firstElementChild).toHaveClass('rgu-slider');
    const thumb = screen.getByRole('slider', { name: 'おんりょう' });
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '100');
    expect(thumb).toHaveAttribute('aria-valuenow', '40');
  });

  it('defaultValue 省略時は min から始まる', () => {
    render(<Slider aria-label="おと" min={10} max={50} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10');
  });

  it('矢印キーで ±step、PageUp/Down で ±10 step、Home/End で端へ動く', () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="おと" defaultValue={50} step={5} onValueChange={onValueChange} />);
    const thumb = screen.getByRole('slider');
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(thumb).toHaveAttribute('aria-valuenow', '55');
    fireEvent.keyDown(thumb, { key: 'ArrowDown' });
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
    fireEvent.keyDown(thumb, { key: 'PageUp' });
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    fireEvent.keyDown(thumb, { key: 'Home' });
    expect(thumb).toHaveAttribute('aria-valuenow', '0');
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    expect(onValueChange).toHaveBeenLastCalledWith(100);
  });

  it('端を越えず、変化が無いときは onValueChange を呼ばない', () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="おと" defaultValue={100} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('小数の step でも誤差なく丸まる', () => {
    render(<Slider aria-label="おと" defaultValue={0} min={0} max={1} step={0.1} />);
    const thumb = screen.getByRole('slider');
    for (let i = 0; i < 3; i += 1) fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(thumb).toHaveAttribute('aria-valuenow', '0.3');
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState(20);
      return <Slider aria-label="おと" value={v} onValueChange={setV} showValue />;
    }
    render(<Controlled />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '21');
    expect(screen.getByText('21')).toHaveClass('rgu-slider__value');
  });

  it('制御: onValueChange だけでは動かない', () => {
    render(<Slider aria-label="おと" value={20} onValueChange={() => undefined} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '20');
  });

  it('disabled ではキー操作を受けず、aria-disabled になる', () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="おと" defaultValue={20} disabled onValueChange={onValueChange} />);
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('aria-disabled', 'true');
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('つまみの位置が値の割合になる', () => {
    render(<Slider aria-label="おと" defaultValue={25} />);
    expect(screen.getByRole('slider').style.left).toBe('25%');
  });

  it('テーマ属性配下でスライダー用トークンが効き、テーマごとに角が違う', () => {
    injectCss(classic16 + sliderCss);
    render(
      <ThemeProvider>
        <Slider aria-label="おと" />
      </ThemeProvider>,
    );
    const thumb = screen.getByRole('slider');
    expect(resolveToken(thumb, '--rgu-slider-fill')).toBe('var(--rgu-color-accent)');
    expect(resolveToken(thumb, '--rgu-slider-radius')).toBe('0');
    expect(readCss('themes/pastel-16.css')).toContain('--rgu-slider-radius: var(--rgu-radius);');
  });
});
