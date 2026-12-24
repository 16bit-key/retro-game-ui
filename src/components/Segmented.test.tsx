import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Segmented } from './Segmented';
import { readCss } from '../test/readCss';

const options = [
  { value: 'list', label: 'リスト' },
  { value: 'grid', label: 'グリッド' },
  { value: 'map', label: 'ちず', disabled: true },
  { value: 'tile', label: 'タイル' },
];

describe('Segmented', () => {
  it('radiogroup の中に radio を並べ、選択中を aria-checked で表す', () => {
    const { container } = render(<Segmented aria-label="ひょうじ" options={options} defaultValue="grid" />);
    expect(container.firstElementChild).toHaveClass('rgu-segmented');
    expect(screen.getByRole('radiogroup', { name: 'ひょうじ' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(screen.getByRole('radio', { name: 'グリッド' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'リスト' })).toHaveAttribute('aria-checked', 'false');
  });

  it('非制御: クリックで選択が変わり、onValueChange が呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<Segmented aria-label="ひょうじ" options={options} defaultValue="list" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'タイル' }));
    expect(screen.getByRole('radio', { name: 'タイル' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'リスト' })).toHaveAttribute('aria-checked', 'false');
    expect(onValueChange).toHaveBeenCalledWith('tile');
  });

  it('同じ項目の再クリックでは onValueChange を呼ばない', () => {
    const onValueChange = vi.fn();
    render(<Segmented aria-label="ひょうじ" options={options} defaultValue="list" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'リスト' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState('list');
      return <Segmented aria-label="ひょうじ" options={options} value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('radio', { name: 'グリッド' }));
    expect(screen.getByRole('radio', { name: 'グリッド' })).toHaveAttribute('aria-checked', 'true');
  });

  it('制御: onValueChange だけでは選択が変わらない', () => {
    render(<Segmented aria-label="ひょうじ" options={options} value="list" onValueChange={() => undefined} />);
    fireEvent.click(screen.getByRole('radio', { name: 'グリッド' }));
    expect(screen.getByRole('radio', { name: 'リスト' })).toHaveAttribute('aria-checked', 'true');
  });

  it('矢印キーで無効項目を飛ばして移動・選択し、端はループする', () => {
    render(<Segmented aria-label="ひょうじ" options={options} defaultValue="grid" />);
    const group = screen.getByRole('radiogroup');
    screen.getByRole('radio', { name: 'グリッド' }).focus();
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'タイル' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'タイル' })).toHaveFocus();
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'リスト' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(group, { key: 'ArrowLeft' });
    expect(screen.getByRole('radio', { name: 'タイル' })).toHaveAttribute('aria-checked', 'true');
  });

  it('Tab で入れるのは選択中の項目だけ（未選択なら先頭の有効項目）', () => {
    const { unmount } = render(<Segmented aria-label="ひょうじ" options={options} defaultValue="grid" />);
    expect(screen.getByRole('radio', { name: 'グリッド' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'リスト' })).toHaveAttribute('tabindex', '-1');
    unmount();
    render(<Segmented aria-label="ひょうじ" options={options} />);
    expect(screen.getByRole('radio', { name: 'リスト' })).toHaveAttribute('tabindex', '0');
  });

  it('無効な項目・全体 disabled は選べない', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Segmented aria-label="ひょうじ" options={options} defaultValue="list" onValueChange={onValueChange} />,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'ちず' }));
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<Segmented aria-label="ひょうじ" options={options} defaultValue="list" disabled />);
    for (const r of screen.getAllByRole('radio')) expect(r).toBeDisabled();
  });

  it('選択中は浮かせず、枠と地の色で表す（影・transform を使わない）', () => {
    const css = readCss('components/segmented.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = css.match(/\[aria-checked='true'\]\s*\{([^}]*)\}/)![1]!;
    expect(rule).toContain('background: var(--rgu-color-accent)');
    expect(rule).toContain('border-color: var(--rgu-color-accent)');
    expect(rule).not.toMatch(/shadow|transform/);
  });
});
