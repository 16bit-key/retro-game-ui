import { fireEvent, render, screen } from '@testing-library/react';
import { NavLink } from './NavLink';

describe('NavLink', () => {
  it('リンクとして文言と飾りを出す', () => {
    render(<NavLink href="/home" label="ホーム" prepend={<i data-testid="pre" />} append={<b data-testid="app" />} />);
    const link = screen.getByRole('link', { name: 'ホーム' });
    expect(link).toHaveAttribute('href', '/home');
    expect(link).toHaveClass('rgu-navlink__link');
    expect(screen.getByTestId('pre')).toBeInTheDocument();
    expect(screen.getByTestId('app')).toBeInTheDocument();
  });

  it('現在地は aria-current=page、そうでなければ付かない', () => {
    const { rerender } = render(<NavLink href="/a" label="あ" active />);
    expect(screen.getByRole('link', { name: 'あ' })).toHaveAttribute('aria-current', 'page');
    rerender(<NavLink href="/a" label="あ" />);
    expect(screen.getByRole('link', { name: 'あ' })).not.toHaveAttribute('aria-current');
  });

  it('クリックで onClick が呼ばれる', () => {
    const onClick = vi.fn((e) => e.preventDefault());
    render(<NavLink href="/a" label="あ" onClick={onClick} />);
    fireEvent.click(screen.getByRole('link', { name: 'あ' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('無効: aria-disabled・href なし・フォーカス順から外れ、onClick を呼ばない', () => {
    const onClick = vi.fn();
    render(<NavLink href="/a" label="あ" disabled onClick={onClick} />);
    const link = screen.getByText('あ').closest('a')!;
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('tabindex', '-1');
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('子項目は字下げ用の入れ物の中に並ぶ', () => {
    const { container } = render(
      <NavLink href="/p" label="おや">
        <NavLink href="/c" label="こ" />
      </NavLink>,
    );
    const children = container.querySelector('.rgu-navlink__children')!;
    expect(children).toContainElement(screen.getByRole('link', { name: 'こ' }));
    expect(children).not.toContainElement(screen.getByRole('link', { name: 'おや' }));
  });

  it('子項目が無ければ字下げの入れ物を出さない', () => {
    const { container } = render(<NavLink href="/p" label="おや" />);
    expect(container.querySelector('.rgu-navlink__children')).toBeNull();
  });
});
