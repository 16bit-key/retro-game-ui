import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ColorPicker } from './ColorPicker';
import { readCss } from '../test/readCss';

const css = readCss('components/color-picker.css');

describe('ColorPicker', () => {
  it('面・色相・不透明度のスライダーと 16 進入力欄を持つ', () => {
    const { container } = render(<ColorPicker label="いろ" defaultValue="#ff0000" />);
    expect(container.firstElementChild).toHaveClass('rgu-colorpicker');
    expect(screen.getByRole('group', { name: 'いろ' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: '彩度と明度' })).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByRole('slider', { name: '色相' })).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('slider', { name: '不透明度' })).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByRole('textbox', { name: '色の値' })).toHaveValue('#ff0000');
  });

  it('alpha=false では不透明度の帯を出さない', () => {
    render(<ColorPicker alpha={false} defaultValue="#00ff00" />);
    expect(screen.queryByRole('slider', { name: '不透明度' })).toBeNull();
  });

  it('色相のキー操作で値が変わり、onValueChange に正規化した 16 進が渡る', () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onValueChange={onValueChange} />);
    const hue = screen.getByRole('slider', { name: '色相' });
    fireEvent.keyDown(hue, { key: 'End' });
    expect(hue).toHaveAttribute('aria-valuenow', '360');
    fireEvent.keyDown(hue, { key: 'Home' });
    fireEvent.keyDown(hue, { key: 'PageUp' });
    expect(hue).toHaveAttribute('aria-valuenow', '36');
    expect(screen.getByRole('textbox')).toHaveValue('#ff9900');
    expect(onValueChange).toHaveBeenLastCalledWith('#ff9900');
  });

  it('面のキー操作で彩度と明度が変わる', () => {
    render(<ColorPicker defaultValue="#ff0000" />);
    const surface = screen.getByRole('slider', { name: '彩度と明度' });
    fireEvent.keyDown(surface, { key: 'ArrowLeft' });
    fireEvent.keyDown(surface, { key: 'PageDown' });
    expect(surface).toHaveAttribute('aria-valuenow', '99');
    expect(surface).toHaveAttribute('aria-valuetext', '彩度と明度: 99%, 90%');
    fireEvent.keyDown(surface, { key: 'Home' });
    expect(surface).toHaveAttribute('aria-valuenow', '0');
  });

  it('不透明度が 1 未満なら 8 桁の 16 進になる', () => {
    render(<ColorPicker defaultValue="#ff0000" />);
    fireEvent.keyDown(screen.getByRole('slider', { name: '不透明度' }), { key: 'End' });
    fireEvent.keyDown(screen.getByRole('slider', { name: '不透明度' }), { key: 'PageDown' });
    expect(screen.getByRole('textbox')).toHaveValue('#ff0000e6');
  });

  it('入力欄: 3 桁・# 無しも受け付け、不正な間は aria-invalid、blur で現在値へ戻る', () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#000000" onValueChange={onValueChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'f0a' } });
    expect(onValueChange).toHaveBeenLastCalledWith('#ff00aa');
    fireEvent.change(input, { target: { value: '#zz' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    fireEvent.blur(input);
    expect(input).toHaveValue('#ff00aa');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('制御: value の持ち主は利用側で、外から変えると表示も変わる', () => {
    function Controlled() {
      const [v, setV] = useState('#0000ff');
      return (
        <>
          <ColorPicker value={v} onValueChange={setV} />
          <button onClick={() => setV('#00ff00')}>緑にする</button>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.keyDown(screen.getByRole('slider', { name: '彩度と明度' }), { key: 'ArrowLeft' });
    expect(screen.getByRole('textbox')).toHaveValue('#0303ff');
    fireEvent.click(screen.getByText('緑にする'));
    expect(screen.getByRole('textbox')).toHaveValue('#00ff00');
    expect(screen.getByRole('slider', { name: '色相' })).toHaveAttribute('aria-valuenow', '120');
  });

  it('無彩色にしても色相を失わない', () => {
    render(<ColorPicker defaultValue="#ff0000" />);
    fireEvent.keyDown(screen.getByRole('slider', { name: '色相' }), { key: 'PageUp' });
    fireEvent.keyDown(screen.getByRole('slider', { name: '彩度と明度' }), { key: 'Home' });
    expect(screen.getByRole('slider', { name: '色相' })).toHaveAttribute('aria-valuenow', '36');
  });

  it('disabled: 操作できない', () => {
    const onValueChange = vi.fn();
    render(<ColorPicker disabled defaultValue="#ff0000" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: '色相' }), { key: 'End' });
    fireEvent.keyDown(screen.getByRole('slider', { name: '彩度と明度' }), { key: 'Home' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('面のグラデーション両端はテーマのトークン参照で、色の直書きが無い', () => {
    expect(css).toContain('var(--rgu-colorpicker-light)');
    expect(css).toContain('var(--rgu-colorpicker-dark)');
  });
});
