import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Chat, ChatInput, ChatMessage } from './Chat';

describe('Chat', () => {
  it('role=log の会話ログとして子を描画し、追加分を読み上げ対象にする', () => {
    render(
      <Chat aria-label="ログ">
        <ChatMessage>やあ</ChatMessage>
      </Chat>,
    );
    const log = screen.getByRole('log', { name: 'ログ' });
    expect(log).toHaveClass('rgu-chat');
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(log).toHaveAttribute('aria-relevant', 'additions');
    expect(screen.getByText('やあ')).toBeInTheDocument();
  });
});

describe('ChatMessage', () => {
  it('既定は other で、発言者名と時刻を出す', () => {
    render(
      <ChatMessage author="ガイド" time="10:00">
        こんにちは
      </ChatMessage>,
    );
    const bubble = screen.getByText('こんにちは');
    expect(bubble).toHaveClass('rgu-chat-message__bubble');
    expect(bubble.parentElement).toHaveClass('rgu-chat-message--other');
    expect(screen.getByText('ガイド')).toHaveClass('rgu-chat-message__author');
    expect(screen.getByText('10:00')).toHaveClass('rgu-chat-message__time');
  });

  it('from で立場の修飾クラスが変わる', () => {
    const { rerender } = render(<ChatMessage from="self">a</ChatMessage>);
    expect(screen.getByText('a').parentElement).toHaveClass('rgu-chat-message--self');
    rerender(<ChatMessage from="system">a</ChatMessage>);
    expect(screen.getByText('a').parentElement).toHaveClass('rgu-chat-message--system');
  });

  it('system では発言者名・時刻を出さない', () => {
    render(
      <ChatMessage from="system" author="誰か" time="10:00">
        告知
      </ChatMessage>,
    );
    expect(screen.queryByText('誰か')).toBeNull();
    expect(screen.queryByText('10:00')).toBeNull();
  });

  it('発言者名・時刻が無ければ添え書きの行を作らない', () => {
    const { container } = render(<ChatMessage>x</ChatMessage>);
    expect(container.querySelector('.rgu-chat-message__meta')).toBeNull();
  });

  it('streaming の間は aria-busy とカーソルを出し、止まれば外す', () => {
    const { container, rerender } = render(<ChatMessage streaming>生成中</ChatMessage>);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('aria-busy', 'true');
    expect(root).toHaveClass('rgu-chat-message--streaming');
    expect(container.querySelector('.rgu-chat-message__caret')).toHaveAttribute('aria-hidden', 'true');
    rerender(<ChatMessage>生成中</ChatMessage>);
    expect(root).not.toHaveAttribute('aria-busy');
    expect(container.querySelector('.rgu-chat-message__caret')).toBeNull();
  });
});

describe('ChatInput', () => {
  const field = () => screen.getByRole('textbox');
  const send = () => screen.getByRole('button', { name: '送信' });

  it('空のときは送信ボタンが無効', () => {
    render(<ChatInput />);
    expect(send()).toBeDisabled();
    fireEvent.change(field(), { target: { value: '   ' } });
    expect(send()).toBeDisabled();
    fireEvent.change(field(), { target: { value: 'やあ' } });
    expect(send()).toBeEnabled();
  });

  it('非制御: ボタンで onSend を呼び、欄を空にする', () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);
    fireEvent.change(field(), { target: { value: 'やあ' } });
    fireEvent.click(send());
    expect(onSend).toHaveBeenCalledWith('やあ');
    expect(field()).toHaveValue('');
  });

  it('Enter で送信し、Shift+Enter では送信しない', () => {
    const onSend = vi.fn();
    render(<ChatInput defaultValue="a" onSend={onSend} />);
    fireEvent.keyDown(field(), { key: 'Enter', shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).toHaveBeenCalledWith('a');
  });

  it('変換確定中の Enter は送信しない', () => {
    const onSend = vi.fn();
    render(<ChatInput defaultValue="a" onSend={onSend} />);
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('空白だけでは Enter でも送信しない', () => {
    const onSend = vi.fn();
    render(<ChatInput defaultValue="  " onSend={onSend} />);
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('onKeyDown で preventDefault すれば送信を止められる', () => {
    const onSend = vi.fn();
    render(<ChatInput defaultValue="a" onSend={onSend} onKeyDown={(e) => e.preventDefault()} />);
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('制御: value に従い、送信しても欄は利用側が決める', () => {
    const onSend = vi.fn();
    function Host() {
      const [v, setV] = useState('ほん');
      return <ChatInput value={v} onValueChange={setV} onSend={onSend} />;
    }
    render(<Host />);
    expect(field()).toHaveValue('ほん');
    fireEvent.change(field(), { target: { value: 'ほんじつ' } });
    expect(field()).toHaveValue('ほんじつ');
    fireEvent.click(send());
    expect(onSend).toHaveBeenCalledWith('ほんじつ');
    expect(field()).toHaveValue('ほんじつ');
  });

  it('onValueChange が入力ごとに呼ばれる', () => {
    const onValueChange = vi.fn();
    render(<ChatInput onValueChange={onValueChange} />);
    fireEvent.change(field(), { target: { value: 'x' } });
    expect(onValueChange).toHaveBeenCalledWith('x');
  });

  it('disabled では欄もボタンも無効で、Enter でも送信しない', () => {
    const onSend = vi.fn();
    render(<ChatInput disabled defaultValue="a" onSend={onSend} />);
    expect(field()).toBeDisabled();
    expect(send()).toBeDisabled();
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('sendLabel と actions を差し替えられる', () => {
    render(<ChatInput sendLabel="おくる" actions={<button type="button">添付</button>} />);
    expect(screen.getByRole('button', { name: 'おくる' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '添付' })).toBeInTheDocument();
  });
});
