import { fireEvent, render, screen } from '@testing-library/react';
import { Popover } from './Popover';

const trigger = () => screen.getByRole('button', { name: 'ひらく' });

describe('Popover', () => {
  it('閉じているとき中身は無く、aria-expanded=false', () => {
    render(<Popover trigger={<button>ひらく</button>}>中身</Popover>);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('非制御: クリックで開閉し、aria-controls が中身を指す', () => {
    const onOpenChange = vi.fn();
    render(
      <Popover trigger={<button>ひらく</button>} onOpenChange={onOpenChange} aria-label="せつめい">
        中身
      </Popover>,
    );
    fireEvent.click(trigger());
    const dialog = screen.getByRole('dialog', { name: 'せつめい' });
    expect(dialog).toHaveTextContent('中身');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(trigger()).toHaveAttribute('aria-controls', dialog.id);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(trigger());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('defaultOpen で開いた状態から始まる', () => {
    render(<Popover trigger={<button>ひらく</button>} defaultOpen>中身</Popover>);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('制御: open が持ち主で、操作は onOpenChange へ通知するだけ', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Popover trigger={<button>ひらく</button>} open={false} onOpenChange={onOpenChange}>
        中身
      </Popover>,
    );
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(
      <Popover trigger={<button>ひらく</button>} open onOpenChange={onOpenChange}>
        中身
      </Popover>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('Esc とクリック外で閉じ、内側のクリックでは閉じない', () => {
    render(
      <div>
        <button>そと</button>
        <Popover trigger={<button>ひらく</button>} defaultOpen>
          <span>中身</span>
        </Popover>
      </div>,
    );
    fireEvent.mouseDown(screen.getByText('中身'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('button', { name: 'そと' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(trigger());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('hover: 乗せると開き、外れると閉じ、クリックでは開閉しない', () => {
    const { container } = render(
      <Popover trigger={<button>ひらく</button>} openOn="hover">
        中身
      </Popover>,
    );
    const root = container.firstElementChild as HTMLElement;
    fireEvent.click(trigger());
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.mouseEnter(root);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.mouseLeave(root);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('hover: フォーカスでも開く', () => {
    render(
      <Popover trigger={<button>ひらく</button>} openOn="hover">
        中身
      </Popover>,
    );
    fireEvent.focus(trigger());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('placement を data 属性で持ち、trigger 自身の onClick も呼ばれる', () => {
    const onClick = vi.fn();
    render(
      <Popover trigger={<button onClick={onClick}>ひらく</button>} placement="top">
        中身
      </Popover>,
    );
    fireEvent.click(trigger());
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveAttribute('data-placement', 'top');
  });
});
