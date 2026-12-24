import { fireEvent, render, screen } from '@testing-library/react';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('画像があれば img を出す（alt 省略時は name）', () => {
    const { container } = render(<Avatar src="/a.png" name="ゆうしゃ" />);
    expect(container.firstElementChild).toHaveClass('rgu-avatar', 'rgu-avatar--md');
    expect(screen.getByRole('img', { name: 'ゆうしゃ' })).toHaveAttribute('src', '/a.png');
  });

  it('alt は name より優先される', () => {
    render(<Avatar src="/a.png" name="ゆうしゃ" alt="しょうぞう" />);
    expect(screen.getByRole('img', { name: 'しょうぞう' })).toBeInTheDocument();
  });

  it('画像が無ければ頭文字（先頭 1 文字）を出す', () => {
    render(<Avatar name="まほうつかい" />);
    expect(screen.getByRole('img', { name: 'まほうつかい' })).toHaveTextContent('ま');
  });

  it('画像の読み込み失敗で頭文字へ切り替わり、src が変わると画像へ戻る', () => {
    const { rerender } = render(<Avatar src="/bad.png" name="そうりょ" />);
    fireEvent.error(screen.getByRole('img', { name: 'そうりょ' }));
    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: 'そうりょ' })).toHaveTextContent('そ');
    rerender(<Avatar src="/good.png" name="そうりょ" />);
    expect(document.querySelector('img')).toHaveAttribute('src', '/good.png');
  });

  it('画像も名前も無ければ fallback（既定は ?）', () => {
    const { rerender, container } = render(<Avatar />);
    expect(container).toHaveTextContent('?');
    rerender(<Avatar fallback="★" />);
    expect(container).toHaveTextContent('★');
  });

  it('size をクラスで表す', () => {
    const { container } = render(<Avatar name="あ" size="lg" />);
    expect(container.firstElementChild).toHaveClass('rgu-avatar--lg');
  });

  it('状態点は status を渡したときだけ出て、statusLabel で読み上げ名が付く', () => {
    const { container, rerender } = render(<Avatar name="あ" />);
    expect(container.querySelector('.rgu-avatar__status')).toBeNull();
    rerender(<Avatar name="あ" status="success" statusLabel="オンライン" />);
    expect(screen.getByRole('img', { name: 'オンライン' })).toHaveClass('rgu-avatar__status--success');
  });
});
