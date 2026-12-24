import { fireEvent, render, screen } from '@testing-library/react';
import { ButtonGroup } from './ButtonGroup';

const items = [
  { value: 'new', label: 'しんき' },
  { value: 'open', label: 'ひらく' },
  { value: 'save', label: 'ほぞん', disabled: true },
  { value: 'quit', label: 'おわる' },
];

describe('ButtonGroup', () => {
  it('group の中にボタンを並べる', () => {
    const { container } = render(<ButtonGroup aria-label="そうさ" items={items} />);
    expect(container.firstElementChild).toHaveClass('rgu-button-group');
    expect(screen.getByRole('group', { name: 'そうさ' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'ほぞん' })).toBeDisabled();
  });

  it('通常は押下状態を持たず、クリックで onItemClick が呼ばれる', () => {
    const onItemClick = vi.fn();
    render(<ButtonGroup items={items} onItemClick={onItemClick} />);
    const button = screen.getByRole('button', { name: 'ひらく' });
    expect(button).not.toHaveAttribute('aria-pressed');
    fireEvent.click(button);
    expect(onItemClick).toHaveBeenCalledWith('open');
  });

  it('selectable（非制御）: 選んだ 1 つが aria-pressed になり onValueChange が呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<ButtonGroup items={items} selectable defaultValue="new" onValueChange={onValueChange} />);
    expect(screen.getByRole('button', { name: 'しんき' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'おわる' }));
    expect(screen.getByRole('button', { name: 'おわる' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'しんき' })).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenCalledWith('quit');
  });

  it('selectable（制御）: value に従い、押しても自動では変わらない', () => {
    const onValueChange = vi.fn();
    render(<ButtonGroup items={items} selectable value="new" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'ひらく' }));
    expect(onValueChange).toHaveBeenCalledWith('open');
    expect(screen.getByRole('button', { name: 'ひらく' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('矢印キーで有効なボタン間のフォーカスが移る（端では止まる）', () => {
    render(<ButtonGroup items={items} />);
    const first = screen.getByRole('button', { name: 'しんき' });
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'ひらく' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('button', { name: 'ひらく' }), { key: 'ArrowRight' });
    // Skip the disabled "ほぞん" ("save")
    expect(screen.getByRole('button', { name: 'おわる' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('button', { name: 'おわる' }), { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'おわる' })).toHaveFocus();
  });

  it('全体の disabled で全ボタンが無効になる', () => {
    render(<ButtonGroup items={items} disabled />);
    screen.getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
  });
});
