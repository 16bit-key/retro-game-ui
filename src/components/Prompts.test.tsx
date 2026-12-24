import { fireEvent, render, screen } from '@testing-library/react';
import { Prompts } from './Prompts';
import type { PromptItem } from './Prompts';
import { readCss } from '../test/readCss';

const promptsCss = readCss('components/prompts.css');

const items: PromptItem[] = [
  { key: 'a', label: 'つよさをみる', description: 'ステータスを表示' },
  { key: 'b', label: 'まほうをみる', disabled: true },
  { key: 'c', label: 'どうぐをみる' },
];

describe('Prompts', () => {
  it('見出しを group の名前にし、候補をボタンで描画する', () => {
    render(<Prompts title="つぎのいっぽ" items={items} />);
    expect(screen.getByRole('group', { name: 'つぎのいっぽ' })).toHaveClass('rgu-prompts');
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByText('ステータスを表示')).toHaveClass('rgu-prompts__description');
  });

  it('見出しが無ければ group に名前を付けない', () => {
    render(<Prompts items={items} />);
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-labelledby');
  });

  it('クリックで onItemClick が項目付きで呼ばれる', () => {
    const onItemClick = vi.fn();
    render(<Prompts items={items} onItemClick={onItemClick} />);
    fireEvent.click(screen.getByRole('button', { name: /どうぐをみる/ }));
    expect(onItemClick).toHaveBeenCalledWith(items[2]);
  });

  it('項目の disabled は押せず、全体の disabled は全候補を無効にする', () => {
    const onItemClick = vi.fn();
    const { rerender } = render(<Prompts items={items} onItemClick={onItemClick} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons[1]).toBeDisabled();
    fireEvent.click(buttons[1]!);
    expect(onItemClick).not.toHaveBeenCalled();
    rerender(<Prompts items={items} onItemClick={onItemClick} disabled />);
    screen.getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
  });

  it('矢印キーで無効候補を飛ばして移動し、端では止まる', () => {
    render(<Prompts items={items} />);
    const buttons = screen.getAllByRole('button');
    buttons[0]!.focus();
    fireEvent.keyDown(buttons[0]!, { key: 'ArrowRight' });
    expect(buttons[2]).toHaveFocus();
    fireEvent.keyDown(buttons[2]!, { key: 'ArrowRight' });
    expect(buttons[2]).toHaveFocus();
    fireEvent.keyDown(buttons[2]!, { key: 'ArrowLeft' });
    expect(buttons[0]).toHaveFocus();
  });

  it('縦並びでは上下の矢印キーで移動し、vertical クラスが付く', () => {
    render(<Prompts items={items} vertical />);
    expect(screen.getByRole('group')).toHaveClass('rgu-prompts--vertical');
    const buttons = screen.getAllByRole('button');
    buttons[0]!.focus();
    fireEvent.keyDown(buttons[0]!, { key: 'ArrowRight' });
    expect(buttons[0]).toHaveFocus();
    fireEvent.keyDown(buttons[0]!, { key: 'ArrowDown' });
    expect(buttons[2]).toHaveFocus();
  });

  it('利用側の onKeyDown が呼ばれ、className が足される', () => {
    const onKeyDown = vi.fn();
    render(<Prompts items={items} className="extra" onKeyDown={onKeyDown} />);
    fireEvent.keyDown(screen.getAllByRole('button')[0]!, { key: 'ArrowRight' });
    expect(onKeyDown).toHaveBeenCalled();
    expect(screen.getByRole('group')).toHaveClass('rgu-prompts', 'extra');
  });

  it('CSS は候補にカーソル記号とフォーカス枠を持つ', () => {
    expect(promptsCss).toContain('var(--rgu-cursor-content)');
    expect(promptsCss).toMatch(/\.rgu-prompts__item:focus-visible/);
  });
});
