import { fireEvent, render, screen } from '@testing-library/react';
import { Burger } from './Burger';

describe('Burger', () => {
  it('button で aria-expanded=false から始まり、線を 3 本持つ', () => {
    const { container } = render(<Burger aria-label="メニュー" />);
    const btn = screen.getByRole('button', { name: 'メニュー' });
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelectorAll('.rgu-burger__bar')).toHaveLength(3);
  });

  it('非制御: クリックで開閉が切り替わり onOpenChange が呼ばれる', () => {
    const onOpenChange = vi.fn();
    render(<Burger aria-label="メニュー" onOpenChange={onOpenChange} />);
    const btn = screen.getByRole('button');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(btn).toHaveAttribute('data-open');
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('defaultOpen で開いた状態から始める', () => {
    render(<Burger aria-label="メニュー" defaultOpen />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('制御: open prop が状態を決め、クリックでは自動で変わらない', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Burger aria-label="メニュー" open={false} onOpenChange={onOpenChange} />);
    const btn = screen.getByRole('button');
    fireEvent.click(btn);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    rerender(<Burger aria-label="メニュー" open onOpenChange={onOpenChange} />);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
  });

  it('disabled のときはクリックしても切り替わらない', () => {
    const onOpenChange = vi.fn();
    render(<Burger aria-label="メニュー" disabled onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
