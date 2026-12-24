import { render, screen } from '@testing-library/react';
import { Code } from './Code';

describe('Code', () => {
  it('既定は行内（code 要素）', () => {
    render(<Code>npm test</Code>);
    const el = screen.getByText('npm test');
    expect(el.tagName).toBe('CODE');
    expect(el).toHaveClass('rgu-code', 'rgu-code--inline');
  });

  it('block で pre の中に code を置く', () => {
    const { container } = render(<Code block>{'a\nb'}</Code>);
    const pre = container.querySelector('pre') as HTMLElement;
    expect(pre).toHaveClass('rgu-code', 'rgu-code--block');
    expect(pre.querySelector('code')).toHaveTextContent(/a\s*b/);
  });

  it('className を引き継ぐ', () => {
    render(<Code className="extra">x</Code>);
    expect(screen.getByText('x')).toHaveClass('extra');
  });
});
