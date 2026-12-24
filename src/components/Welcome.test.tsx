import { fireEvent, render, screen } from '@testing-library/react';
import { Welcome } from './Welcome';

const items = [
  { key: 'a', icon: '★', title: 'はなす', description: '何でもきいて' },
  { key: 'b', title: 'しらべる', disabled: true },
];

describe('Welcome', () => {
  it('記号・見出し・説明・項目・アクションを描画する', () => {
    render(
      <Welcome
        icon="☆"
        title="ようこそ"
        description="はじめましょう"
        items={items}
        actions={<button type="button">はじめる</button>}
      />,
    );
    expect(document.querySelector('section')).toHaveClass('rgu-welcome');
    expect(screen.getByRole('heading', { name: 'ようこそ' })).toHaveClass('rgu-welcome__title');
    expect(screen.getByText('はじめましょう')).toHaveClass('rgu-welcome__description');
    expect(screen.getByText('☆')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('何でもきいて')).toHaveClass('rgu-welcome__item-description');
    expect(screen.getByRole('button', { name: 'はじめる' }).closest('.rgu-welcome__actions')).not.toBeNull();
  });

  it('指定の無い要素は出さない', () => {
    const { container } = render(<Welcome />);
    expect(container.querySelector('.rgu-welcome')).not.toBeNull();
    for (const part of ['icon', 'title', 'description', 'body', 'items', 'actions']) {
      expect(container.querySelector(`.rgu-welcome__${part}`)).toBeNull();
    }
  });

  it('onItemSelect が無ければ項目は押せない行になる', () => {
    render(<Welcome items={items} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('しらべる').closest('.rgu-welcome__item-static')).toHaveAttribute('aria-disabled', 'true');
  });

  it('項目は button（Enter・Space は標準動作）で、選ぶと key を渡し、disabled は選べない', () => {
    const onItemSelect = vi.fn();
    render(<Welcome items={items} onItemSelect={onItemSelect} />);
    const first = screen.getByRole('button', { name: /はなす/ });
    expect(first).toHaveAttribute('type', 'button');
    first.focus();
    expect(first).toHaveFocus();
    fireEvent.click(first);
    expect(onItemSelect).toHaveBeenCalledTimes(1);
    expect(onItemSelect).toHaveBeenLastCalledWith('a');
    const disabled = screen.getByRole('button', { name: /しらべる/ });
    expect(disabled).toBeDisabled();
    fireEvent.click(disabled);
    expect(onItemSelect).toHaveBeenCalledTimes(1);
  });

  it('children を body に描画し、className を受け渡す', () => {
    render(<Welcome className="extra">補足</Welcome>);
    expect(screen.getByText('補足')).toHaveClass('rgu-welcome__body');
    expect(screen.getByText('補足').parentElement).toHaveClass('rgu-welcome', 'extra');
  });
});
