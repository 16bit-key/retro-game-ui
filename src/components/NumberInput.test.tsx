import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { NumberInput } from './NumberInput';

describe('NumberInput', () => {
  it('ラベル付きの spinbutton と増減ボタンを描画する', () => {
    const { container } = render(<NumberInput label="かいすう" defaultValue={3} min={0} max={10} />);
    expect(container.firstElementChild).toHaveClass('rgu-number-input');
    const field = screen.getByRole('spinbutton', { name: 'かいすう' });
    expect(field).toHaveValue('3');
    expect(field).toHaveAttribute('aria-valuenow', '3');
    expect(field).toHaveAttribute('aria-valuemin', '0');
    expect(field).toHaveAttribute('aria-valuemax', '10');
    expect(screen.getByRole('button', { name: '減らす' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '増やす' })).toBeInTheDocument();
  });

  it('増減ボタンで ±step する', () => {
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="n" defaultValue={5} step={2} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: '増やす' }));
    expect(screen.getByRole('spinbutton')).toHaveValue('7');
    fireEvent.click(screen.getByRole('button', { name: '減らす' }));
    fireEvent.click(screen.getByRole('button', { name: '減らす' }));
    expect(screen.getByRole('spinbutton')).toHaveValue('3');
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });

  it('上下キーで ±step、PageUp/PageDown で ±10 step、Home/End で min／max', () => {
    render(<NumberInput aria-label="n" defaultValue={5} min={0} max={100} />);
    const field = screen.getByRole('spinbutton');
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    expect(field).toHaveValue('6');
    fireEvent.keyDown(field, { key: 'ArrowDown' });
    fireEvent.keyDown(field, { key: 'ArrowDown' });
    expect(field).toHaveValue('4');
    fireEvent.keyDown(field, { key: 'PageUp' });
    expect(field).toHaveValue('14');
    fireEvent.keyDown(field, { key: 'End' });
    expect(field).toHaveValue('100');
    fireEvent.keyDown(field, { key: 'Home' });
    expect(field).toHaveValue('0');
  });

  it('min／max を越えず、端ではボタンが無効になる', () => {
    render(<NumberInput aria-label="n" defaultValue={9} min={0} max={10} />);
    const field = screen.getByRole('spinbutton');
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    expect(field).toHaveValue('10');
    expect(screen.getByRole('button', { name: '増やす' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '減らす' })).toBeEnabled();
  });

  it('小数の step でも誤差なく増える', () => {
    render(<NumberInput aria-label="n" defaultValue={0} step={0.1} />);
    for (let i = 0; i < 3; i += 1) fireEvent.click(screen.getByRole('button', { name: '増やす' }));
    expect(screen.getByRole('spinbutton')).toHaveValue('0.3');
  });

  it('空欄から上キーで動き出す（min があれば min から）', () => {
    const { unmount } = render(<NumberInput aria-label="n" />);
    fireEvent.keyDown(screen.getByRole('spinbutton'), { key: 'ArrowUp' });
    expect(screen.getByRole('spinbutton')).toHaveValue('1');
    unmount();
    render(<NumberInput aria-label="n" min={5} />);
    fireEvent.keyDown(screen.getByRole('spinbutton'), { key: 'ArrowUp' });
    expect(screen.getByRole('spinbutton')).toHaveValue('5');
  });

  it('入力途中の文字列を保ち、フォーカスを外すと値に整える。空欄は null', () => {
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="n" defaultValue={1} onValueChange={onValueChange} />);
    const field = screen.getByRole('spinbutton');
    fireEvent.change(field, { target: { value: '-' } });
    expect(field).toHaveValue('-');
    fireEvent.change(field, { target: { value: '-4' } });
    expect(onValueChange).toHaveBeenLastCalledWith(-4);
    fireEvent.change(field, { target: { value: '' } });
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    fireEvent.change(field, { target: { value: '8' } });
    fireEvent.blur(field);
    expect(field).toHaveValue('8');
  });

  it('範囲外の入力は min／max へ収まる', () => {
    render(<NumberInput aria-label="n" defaultValue={5} min={0} max={10} />);
    const field = screen.getByRole('spinbutton');
    fireEvent.change(field, { target: { value: '99' } });
    fireEvent.blur(field);
    expect(field).toHaveValue('10');
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState<number | null>(2);
      return <NumberInput aria-label="n" value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('button', { name: '増やす' }));
    expect(screen.getByRole('spinbutton')).toHaveValue('3');
  });

  it('制御: onValueChange だけでは動かない', () => {
    render(<NumberInput aria-label="n" value={2} onValueChange={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: '増やす' }));
    expect(screen.getByRole('spinbutton')).toHaveValue('2');
  });

  it('error で誤り表示になり、メッセージを入力欄へ結ぶ', () => {
    render(<NumberInput label="かいすう" error="10 までです" defaultValue={12} />);
    const field = screen.getByRole('spinbutton');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('10 までです');
  });

  it('disabled・readOnly では操作できない', () => {
    const { rerender } = render(<NumberInput aria-label="n" defaultValue={1} disabled />);
    expect(screen.getByRole('spinbutton')).toBeDisabled();
    expect(screen.getByRole('button', { name: '増やす' })).toBeDisabled();
    rerender(<NumberInput aria-label="n" defaultValue={1} readOnly />);
    fireEvent.keyDown(screen.getByRole('spinbutton'), { key: 'ArrowUp' });
    expect(screen.getByRole('spinbutton')).toHaveValue('1');
    expect(screen.getByRole('button', { name: '増やす' })).toBeDisabled();
  });
});
