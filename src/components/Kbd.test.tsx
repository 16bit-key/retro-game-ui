import { render, screen } from '@testing-library/react';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('kbd 要素でキーを描画する', () => {
    render(<Kbd>Enter</Kbd>);
    const el = screen.getByText('Enter');
    expect(el.tagName).toBe('KBD');
    expect(el).toHaveClass('rgu-kbd');
  });

  it('className と属性を引き継ぐ', () => {
    render(
      <Kbd className="extra" title="確定">
        Esc
      </Kbd>,
    );
    expect(screen.getByText('Esc')).toHaveClass('rgu-kbd', 'extra');
    expect(screen.getByTitle('確定')).toBeInTheDocument();
  });
});
