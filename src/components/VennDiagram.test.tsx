import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { VennDiagram } from './VennDiagram';

const two = [
  { id: 'a', label: 'ほのお' },
  { id: 'b', label: 'こおり' },
];
const three = [...two, { id: 'c', label: 'でんき' }];

describe('VennDiagram', () => {
  it('図全体がアクセシブルネーム付きのグループになり、集合の円と文字が出る', () => {
    const { container } = render(<VennDiagram aria-label="属性" sets={two} />);
    const root = screen.getByRole('group', { name: '属性' });
    expect(root).toHaveClass('rgu-venn');
    expect(container.querySelectorAll('circle.rgu-venn__shape--set')).toHaveLength(2);
    expect(screen.getByText('ほのお')).toBeInTheDocument();
    expect(screen.getByText('こおり')).toBeInTheDocument();
  });

  it('宣言した重なりだけが領域になり、ラベルが出る', () => {
    const { container } = render(
      <VennDiagram aria-label="属性" sets={three} intersections={[{ sets: ['b', 'a'], label: 3 }, { sets: ['a', 'x'], label: 9 }]} />,
    );
    expect(container.querySelectorAll('.rgu-venn__shape--overlap')).toHaveLength(1);
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.queryByText('9')).toBeNull();
  });

  it('3 集合の重なり（3 者共通）も描ける', () => {
    const { container } = render(
      <VennDiagram aria-label="属性" sets={three} intersections={[{ sets: ['a', 'b', 'c'], label: 1 }]} />,
    );
    expect(container.querySelectorAll('.rgu-venn__shape--overlap')).toHaveLength(1);
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('集合が 2 未満なら円を描かない', () => {
    const { container } = render(<VennDiagram aria-label="属性" sets={[two[0]!]} />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('selectable でなければ領域はボタンにならない', () => {
    render(<VennDiagram aria-label="属性" sets={two} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('selectable では領域が aria-pressed のボタンになる（非制御）', () => {
    const onValueChange = vi.fn();
    render(
      <VennDiagram
        aria-label="属性"
        sets={two}
        intersections={[{ sets: ['a', 'b'], label: 2 }]}
        selectable
        onValueChange={onValueChange}
      />,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    const a = screen.getByRole('button', { name: 'ほのお' });
    expect(a).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    fireEvent.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    fireEvent.click(screen.getByRole('button', { name: 'ほのお・こおり 2' }));
    expect(onValueChange).toHaveBeenLastCalledWith('a,b');
  });

  it('defaultValue で初期選択できる', () => {
    render(<VennDiagram aria-label="属性" sets={two} selectable defaultValue="b" />);
    expect(screen.getByRole('button', { name: 'こおり' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('制御: value に従い、クリックでは onValueChange だけが呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<VennDiagram aria-label="属性" sets={two} selectable value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'こおり' }));
    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('button', { name: 'ほのお' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'こおり' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('制御の親が値を更新すると選択が移る', () => {
    function Host() {
      const [v, setV] = useState<string | null>(null);
      return <VennDiagram aria-label="属性" sets={two} selectable value={v} onValueChange={setV} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: 'ほのお' }));
    expect(screen.getByRole('button', { name: 'ほのお' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Enter / Space で選択でき、他のキーでは何も起きない', () => {
    render(<VennDiagram aria-label="属性" sets={two} selectable />);
    const a = screen.getByRole('button', { name: 'ほのお' });
    expect(a).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(a, { key: 'Enter' });
    expect(a).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(a, { key: ' ' });
    expect(a).toHaveAttribute('aria-pressed', 'false');
    fireEvent.keyDown(a, { key: 'a' });
    expect(a).toHaveAttribute('aria-pressed', 'false');
  });

  it('disabled では選択できず、フォーカス対象にもならない', () => {
    const onValueChange = vi.fn();
    render(<VennDiagram aria-label="属性" sets={two} selectable disabled onValueChange={onValueChange} />);
    const a = screen.getByRole('button', { name: 'ほのお' });
    expect(a).toHaveAttribute('aria-disabled', 'true');
    expect(a).toHaveAttribute('tabindex', '-1');
    fireEvent.click(a);
    fireEvent.keyDown(a, { key: 'Enter' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('group', { name: '属性' })).toHaveAttribute('data-disabled');
  });

  it('className と任意属性を受け渡す', () => {
    render(<VennDiagram aria-label="属性" sets={two} className="extra" data-testid="v" />);
    expect(screen.getByTestId('v')).toHaveClass('rgu-venn', 'extra');
  });
});
