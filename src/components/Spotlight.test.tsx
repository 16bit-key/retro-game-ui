import { fireEvent, render, screen } from '@testing-library/react';
import { Spotlight } from './Spotlight';

const options = [
  { value: 'attack', label: 'たたかう' },
  { value: 'magic', label: 'まほう' },
  { value: 'item', label: 'どうぐ' },
  { value: 'flee', label: 'にげる', disabled: true },
];

const input = () => screen.getByRole('combobox');

describe('Spotlight', () => {
  it('閉じているときは何も描画しない', () => {
    const { container } = render(<Spotlight options={options} open={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('開くと dialog・入力・候補を描画し、入力へフォーカスし先頭を強調する', () => {
    render(<Spotlight options={options} open />);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(input()).toHaveFocus();
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: 'たたかう' })).toHaveAttribute('aria-selected', 'true');
    expect(input()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'たたかう' }).id);
  });

  it('入力で絞り込み、0 件なら emptyText を出す', () => {
    render(<Spotlight options={options} open emptyText="なにもない" />);
    fireEvent.change(input(), { target: { value: 'ま' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.change(input(), { target: { value: 'zzz' } });
    expect(screen.queryByRole('option')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('なにもない');
  });

  it('↓と Enter で確定し、onSelect の後に onClose が呼ばれる', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(<Spotlight options={options} open onSelect={onSelect} onClose={onClose} />);
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith('magic');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('無効な候補は飛ばされ、クリックしても確定しない', () => {
    const onSelect = vi.fn();
    render(<Spotlight options={options} open onSelect={onSelect} />);
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'どうぐ' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('option', { name: 'にげる' }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('Esc と覆いのクリックで onClose。パネル内のクリックでは呼ばれない', () => {
    const onClose = vi.fn();
    const { container } = render(<Spotlight options={options} open onClose={onClose} />);
    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(container.firstElementChild as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('開き直すと入力が空に戻る', () => {
    const { rerender } = render(<Spotlight options={options} open />);
    fireEvent.change(input(), { target: { value: 'ま' } });
    rerender(<Spotlight options={options} open={false} />);
    rerender(<Spotlight options={options} open />);
    expect((input() as HTMLInputElement).value).toBe('');
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('Tab／Shift+Tab は内側で循環し、背面へ抜けない', () => {
    render(
      <div>
        <button>背面</button>
        <Spotlight options={options} open />
      </div>,
    );
    expect(input()).toHaveFocus();
    const tab = fireEvent.keyDown(input(), { key: 'Tab' });
    expect(tab).toBe(false);
    expect(input()).toHaveFocus();
    const shiftTab = fireEvent.keyDown(input(), { key: 'Tab', shiftKey: true });
    expect(shiftTab).toBe(false);
    expect(input()).toHaveFocus();
  });
});
