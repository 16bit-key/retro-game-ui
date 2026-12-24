import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Chip } from './Chip';
import { ChipGroup } from './ChipGroup';

describe('Chip', () => {
  it('表示だけの形はボタンを持たない', () => {
    const { container } = render(<Chip>ぼうけん</Chip>);
    expect(container.firstElementChild).toHaveClass('rgu-chip');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('ぼうけん')).toBeInTheDocument();
  });

  it('非制御: クリックで aria-pressed が切り替わり、onSelectedChange が呼ばれる', () => {
    const onSelectedChange = vi.fn();
    const { container } = render(<Chip defaultSelected={false} onSelectedChange={onSelectedChange}>まほう</Chip>);
    const button = screen.getByRole('button', { name: 'まほう' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(container.firstElementChild).toHaveClass('rgu-chip--selected');
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(onSelectedChange).toHaveBeenLastCalledWith(false);
  });

  it('制御: selected の持ち主は利用側', () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <Chip selected={on} onSelectedChange={setOn}>
          わざ
        </Chip>
      );
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('button', { name: 'わざ' }));
    expect(screen.getByRole('button', { name: 'わざ' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御: onSelectedChange だけでは状態が変わらない', () => {
    render(
      <Chip selected={false} onSelectedChange={() => undefined}>
        わざ
      </Chip>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'わざ' }));
    expect(screen.getByRole('button', { name: 'わざ' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('除去ボタンは onRemove を呼び、読み上げ名にラベルが入る', () => {
    const onRemove = vi.fn();
    render(<Chip onRemove={onRemove}>ぼうけん</Chip>);
    fireEvent.click(screen.getByRole('button', { name: '削除 ぼうけん' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('除去ボタンの接頭辞と label を指定できる', () => {
    render(
      <Chip onRemove={() => undefined} removeLabel="はずす" label="なまえ">
        <b>★</b>
      </Chip>,
    );
    expect(screen.getByRole('button', { name: 'はずす なまえ' })).toBeInTheDocument();
  });

  it('選べる形と除去ボタンを両立できる（ボタンは入れ子にならない）', () => {
    render(
      <Chip defaultSelected onRemove={() => undefined}>
        ぶき
      </Chip>,
    );
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'ぶき' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('無効: 押しても反応せず aria-disabled が付く', () => {
    const onSelectedChange = vi.fn();
    const onRemove = vi.fn();
    const { container } = render(
      <Chip disabled onSelectedChange={onSelectedChange} onRemove={onRemove}>
        ぶき
      </Chip>,
    );
    expect(container.firstElementChild).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'ぶき' }));
    fireEvent.click(screen.getByRole('button', { name: '削除 ぶき' }));
    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
  });
});

describe('ChipGroup', () => {
  const options = [
    { value: 'a', label: 'あ' },
    { value: 'b', label: 'い' },
    { value: 'c', label: 'う', disabled: true },
  ];

  it('group の中に Chip を並べ、選択を aria-pressed で表す', () => {
    const { container } = render(<ChipGroup aria-label="ぞくせい" options={options} defaultValue={['b']} />);
    expect(container.firstElementChild).toHaveClass('rgu-chipgroup');
    expect(screen.getByRole('group', { name: 'ぞくせい' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'あ' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'い' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('非制御: 複数選択でき、options の並び順で onValueChange に渡る', () => {
    const onValueChange = vi.fn();
    render(<ChipGroup options={options} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'い' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['b']);
    fireEvent.click(screen.getByRole('button', { name: 'あ' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b']);
    fireEvent.click(screen.getByRole('button', { name: 'い' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['a']);
    expect(screen.getByRole('button', { name: 'あ' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'い' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御: value の持ち主は利用側', () => {
    function Controlled() {
      const [v, setV] = useState<string[]>([]);
      return <ChipGroup options={options} value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('button', { name: 'あ' }));
    expect(screen.getByRole('button', { name: 'あ' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御: onValueChange だけでは選択が変わらない', () => {
    render(<ChipGroup options={options} value={[]} onValueChange={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: 'あ' }));
    expect(screen.getByRole('button', { name: 'あ' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('無効な選択肢と全体無効は選べない', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<ChipGroup options={options} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'う' }));
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<ChipGroup options={options} disabled onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'あ' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
