import { fireEvent, render, screen } from '@testing-library/react';
import { Radio, RadioGroup } from './Radio';

const OPTIONS = [
  { value: 'a', label: 'ひとつめ' },
  { value: 'b', label: 'ふたつめ', disabled: true },
  { value: 'c', label: 'みっつめ' },
  { value: 'd', label: 'よっつめ' },
];

const radio = (name: string) => screen.getByRole('radio', { name });

describe('Radio', () => {
  it('label.rgu-radio の中に radio とラベル文言を描画する', () => {
    const { container } = render(<Radio label="はい" name="q" value="y" />);
    expect(container.firstElementChild).toHaveClass('rgu-radio');
    expect(screen.getByLabelText('はい')).toHaveAttribute('type', 'radio');
    expect(screen.getByText('はい')).toHaveClass('rgu-radio__label');
  });
});

describe('RadioGroup', () => {
  it('role=radiogroup の中に選択肢を描画し、name を共有する', () => {
    render(<RadioGroup aria-label="えらぶ" name="pick" options={OPTIONS} />);
    const group = screen.getByRole('radiogroup', { name: 'えらぶ' });
    expect(group).toHaveClass('rgu-radio-group');
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    for (const r of screen.getAllByRole('radio')) expect(r).toHaveAttribute('name', 'pick');
  });

  it('非制御: defaultValue から始まり、クリックで移る', () => {
    const onValueChange = vi.fn();
    render(<RadioGroup aria-label="g" options={OPTIONS} defaultValue="a" onValueChange={onValueChange} />);
    expect(radio('ひとつめ')).toBeChecked();
    fireEvent.click(radio('みっつめ'));
    expect(radio('みっつめ')).toBeChecked();
    expect(radio('ひとつめ')).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('c');
  });

  it('制御: value の持ち主は利用側', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<RadioGroup aria-label="g" options={OPTIONS} value="a" onValueChange={onValueChange} />);
    fireEvent.click(radio('みっつめ'));
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(radio('ひとつめ')).toBeChecked();
    rerender(<RadioGroup aria-label="g" options={OPTIONS} value="c" onValueChange={onValueChange} />);
    expect(radio('みっつめ')).toBeChecked();
  });

  it('矢印キーで次・前の有効な項目へ移動して選択する（無効は飛ばす）', () => {
    const onValueChange = vi.fn();
    render(<RadioGroup aria-label="g" options={OPTIONS} defaultValue="a" onValueChange={onValueChange} />);
    radio('ひとつめ').focus();
    fireEvent.keyDown(radio('ひとつめ'), { key: 'ArrowDown' });
    expect(radio('みっつめ')).toBeChecked();
    expect(radio('みっつめ')).toHaveFocus();
    fireEvent.keyDown(radio('みっつめ'), { key: 'ArrowRight' });
    expect(radio('よっつめ')).toBeChecked();
    fireEvent.keyDown(radio('よっつめ'), { key: 'ArrowUp' });
    expect(radio('みっつめ')).toBeChecked();
    fireEvent.keyDown(radio('みっつめ'), { key: 'ArrowLeft' });
    expect(radio('ひとつめ')).toBeChecked();
    expect(onValueChange).toHaveBeenCalledTimes(4);
  });

  it('端ではループする', () => {
    render(<RadioGroup aria-label="g" options={OPTIONS} defaultValue="d" />);
    fireEvent.keyDown(radio('よっつめ'), { key: 'ArrowDown' });
    expect(radio('ひとつめ')).toBeChecked();
    fireEvent.keyDown(radio('ひとつめ'), { key: 'ArrowUp' });
    expect(radio('よっつめ')).toBeChecked();
  });

  it('制御モードでも矢印キーは onValueChange を呼ぶだけで、value が変わるまで選択は動かない', () => {
    const onValueChange = vi.fn();
    render(<RadioGroup aria-label="g" options={OPTIONS} value="a" onValueChange={onValueChange} />);
    fireEvent.keyDown(radio('ひとつめ'), { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(radio('ひとつめ')).toBeChecked();
  });

  it('Tab で入るのは選択中の項目だけ（roving tabindex）。選択が無ければ先頭の有効項目', () => {
    const { rerender } = render(<RadioGroup aria-label="g" options={OPTIONS} defaultValue="c" />);
    expect(radio('みっつめ')).toHaveAttribute('tabindex', '0');
    expect(radio('ひとつめ')).toHaveAttribute('tabindex', '-1');
    rerender(<RadioGroup key="none" aria-label="g" options={OPTIONS} />);
    expect(radio('ひとつめ')).toHaveAttribute('tabindex', '0');
    expect(radio('よっつめ')).toHaveAttribute('tabindex', '-1');
  });

  it('無効な項目は選べず、グループの disabled で全体が無効になる', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<RadioGroup aria-label="g" options={OPTIONS} onValueChange={onValueChange} />);
    expect(radio('ふたつめ')).toBeDisabled();
    fireEvent.click(radio('ふたつめ'));
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<RadioGroup aria-label="g" options={OPTIONS} disabled />);
    for (const r of screen.getAllByRole('radio')) expect(r).toBeDisabled();
  });

  it('利用側の onKeyDown が呼ばれ、preventDefault すれば移動しない', () => {
    const onKeyDown = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(<RadioGroup aria-label="g" options={OPTIONS} defaultValue="a" onKeyDown={onKeyDown} />);
    fireEvent.keyDown(radio('ひとつめ'), { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalled();
    expect(radio('ひとつめ')).toBeChecked();
  });
});
