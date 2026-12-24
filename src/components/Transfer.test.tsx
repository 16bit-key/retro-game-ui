import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { Transfer } from './Transfer';

const options = [
  { value: 'a', label: 'あ' },
  { value: 'b', label: 'い' },
  { value: 'c', label: 'う' },
  { value: 'd', label: 'え', disabled: true },
];

const toTarget = () => screen.getByRole('button', { name: '選んだ項目を右へ移す' });
const toSource = () => screen.getByRole('button', { name: '選んだ項目を左へ戻す' });
const lists = (container: HTMLElement) => ({
  source: container.querySelector('.rgu-transfer__list--source') as HTMLElement,
  target: container.querySelector('.rgu-transfer__list--target') as HTMLElement,
});

describe('Transfer', () => {
  it('group の中に左右のリストと移動ボタンを描画する', () => {
    const { container } = render(<Transfer aria-label="なかま" options={options} defaultValue={['c']} />);
    expect(container.firstElementChild).toHaveClass('rgu-transfer');
    expect(screen.getByRole('group', { name: 'なかま' })).toBeInTheDocument();
    const { source, target } = lists(container);
    expect(within(source).getByLabelText('あ')).toBeInTheDocument();
    expect(within(source).queryByLabelText('う')).toBeNull();
    expect(within(target).getByLabelText('う')).toBeInTheDocument();
  });

  it('チェックして右へ移すと、項目が移り、onValueChange が options の並びで呼ばれる', () => {
    const onValueChange = vi.fn();
    const { container } = render(<Transfer options={options} defaultValue={['b']} onValueChange={onValueChange} />);
    expect(toTarget()).toBeDisabled();
    fireEvent.click(screen.getByLabelText('う'));
    fireEvent.click(screen.getByLabelText('あ'));
    fireEvent.click(toTarget());
    expect(onValueChange).toHaveBeenCalledWith(['a', 'b', 'c']);
    const { target, source } = lists(container);
    expect(within(target).getByLabelText('あ')).not.toBeChecked();
    expect(within(source).queryByLabelText('あ')).toBeNull();
    expect(toTarget()).toBeDisabled();
  });

  it('左へ戻せる', () => {
    const onValueChange = vi.fn();
    render(<Transfer options={options} defaultValue={['a', 'b']} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByLabelText('い'));
    fireEvent.click(toSource());
    expect(onValueChange).toHaveBeenCalledWith(['a']);
  });

  it('見出しのチェックで全選択でき、一部のときは中間表示になる', () => {
    const { container } = render(<Transfer options={options} titles={{ source: '元', target: '先' }} />);
    const { source } = lists(container);
    const head = within(source).getByLabelText('元') as HTMLInputElement;
    fireEvent.click(screen.getByLabelText('あ'));
    expect(head.indeterminate).toBe(true);
    fireEvent.click(head);
    expect(head.indeterminate).toBe(false);
    expect(head).toBeChecked();
    expect(screen.getByLabelText('い')).toBeChecked();
    // Disabled items cannot be selected
    expect(screen.getByLabelText('え')).not.toBeChecked();
    fireEvent.click(head);
    expect(screen.getByLabelText('あ')).not.toBeChecked();
  });

  it('無効な項目は移せない', () => {
    render(<Transfer options={options} />);
    expect(screen.getByLabelText('え')).toBeDisabled();
  });

  it('制御: value の持ち主は利用側（更新しなければ移らない）', () => {
    const onValueChange = vi.fn();
    const { container } = render(<Transfer options={options} value={[]} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByLabelText('あ'));
    fireEvent.click(toTarget());
    expect(onValueChange).toHaveBeenCalledWith(['a']);
    expect(within(lists(container).source).getByLabelText('あ')).toBeInTheDocument();
  });

  it('制御: 利用側が更新すると移る', () => {
    function Host() {
      const [v, setV] = useState<string[]>([]);
      return <Transfer options={options} value={v} onValueChange={setV} />;
    }
    const { container } = render(<Host />);
    fireEvent.click(screen.getByLabelText('い'));
    fireEvent.click(toTarget());
    expect(within(lists(container).target).getByLabelText('い')).toBeInTheDocument();
  });

  it('disabled なら全て操作できない', () => {
    render(<Transfer options={options} disabled />);
    expect(screen.getByLabelText('あ')).toBeDisabled();
    expect(toTarget()).toBeDisabled();
    expect(toSource()).toBeDisabled();
  });

  it('見出しに選択数を表示する', () => {
    const { container } = render(<Transfer options={options} />);
    fireEvent.click(screen.getByLabelText('あ'));
    expect(container.querySelector('.rgu-transfer__list--source .rgu-transfer__count')).toHaveTextContent('1/4');
  });
});
