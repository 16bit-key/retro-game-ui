import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ExpansionPanels } from './ExpansionPanels';
import type { ExpansionPanelItem } from './ExpansionPanels';

const items: ExpansionPanelItem[] = [
  { value: 'a', title: 'ぶき', content: '本文A' },
  { value: 'b', title: 'ぼうぐ', content: '本文B', disabled: true },
  { value: 'c', title: 'どうぐ', content: '本文C' },
];

describe('ExpansionPanels', () => {
  it('見出しボタンと領域を描画し、aria-expanded／aria-controls／labelledby で結ぶ', () => {
    const { container } = render(<ExpansionPanels items={items} defaultValue={['a']} />);
    expect(container.firstElementChild).toHaveClass('rgu-expansion');
    const head = screen.getByRole('button', { name: 'ぶき' });
    expect(head).toHaveAttribute('aria-expanded', 'true');
    const region = screen.getByRole('region', { name: 'ぶき' });
    expect(head.getAttribute('aria-controls')).toBe(region.id);
    expect(region).toBeVisible();
    expect(screen.getByRole('button', { name: 'どうぐ' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('本文C')).not.toBeVisible();
  });

  it('既定は 1 つだけ開く: 別を開くと前のが閉じる', () => {
    const onValueChange = vi.fn();
    render(<ExpansionPanels items={items} defaultValue={['a']} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'どうぐ' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['c']);
    expect(screen.getByRole('button', { name: 'ぶき' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'どうぐ' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('開いているものをもう一度押すと閉じる', () => {
    render(<ExpansionPanels items={items} defaultValue={['a']} />);
    fireEvent.click(screen.getByRole('button', { name: 'ぶき' }));
    expect(screen.getByRole('button', { name: 'ぶき' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('multiple: 複数を同時に開ける', () => {
    render(<ExpansionPanels items={items} multiple defaultValue={['a']} />);
    fireEvent.click(screen.getByRole('button', { name: 'どうぐ' }));
    expect(screen.getByRole('button', { name: 'ぶき' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'どうぐ' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('無効な項目は押せない', () => {
    render(<ExpansionPanels items={items} />);
    expect(screen.getByRole('button', { name: 'ぼうぐ' })).toBeDisabled();
  });

  it('制御モード: value に従い、押しても自動では変わらない', () => {
    const onValueChange = vi.fn();
    render(<ExpansionPanels items={items} value={['a']} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'どうぐ' }));
    expect(onValueChange).toHaveBeenCalledWith(['c']);
    expect(screen.getByRole('button', { name: 'どうぐ' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('制御モードで利用側が value を更新すると追随する', () => {
    function Harness() {
      const [v, setV] = useState<string[]>([]);
      return <ExpansionPanels items={items} value={v} onValueChange={setV} />;
    }
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'ぶき' }));
    expect(screen.getByRole('button', { name: 'ぶき' })).toHaveAttribute('aria-expanded', 'true');
  });
});
