import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { AudioPlayer } from './AudioPlayer';
import { readCss } from '../test/readCss';

const css = readCss('components/audio-player.css');

describe('AudioPlayer', () => {
  it('グループ名・シークバー・現在位置と全体時間を描画する', () => {
    const { container } = render(<AudioPlayer title="だい1わ" duration={754} defaultCurrentTime={60} />);
    expect(container.firstElementChild).toHaveClass('rgu-audio-player');
    expect(screen.getByRole('group', { name: 'だい1わ' })).toBeInTheDocument();
    const seek = screen.getByRole('slider', { name: '再生位置' });
    expect(seek).toHaveAttribute('aria-valuemax', '754');
    expect(seek).toHaveAttribute('aria-valuenow', '60');
    expect(screen.getByText('1:00')).toBeInTheDocument();
    expect(screen.getByText('12:34')).toBeInTheDocument();
  });

  it('非制御: 再生ボタンで再生状態が切り替わり、再生中表示が出る', () => {
    const onPlayingChange = vi.fn();
    render(<AudioPlayer duration={100} onPlayingChange={onPlayingChange} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: '一時停止' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('再生中');
    fireEvent.click(screen.getByRole('button', { name: '一時停止' }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('制御: playing は利用側が持ち、押しても自動では変わらない', () => {
    const onPlayingChange = vi.fn();
    render(<AudioPlayer duration={100} playing={false} onPlayingChange={onPlayingChange} />);
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    expect(onPlayingChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: '再生' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('スキップ: 既定で 15 秒戻り・30 秒進み、端で止まる', () => {
    const onSeek = vi.fn();
    render(<AudioPlayer duration={100} defaultCurrentTime={20} onSeek={onSeek} />);
    const seek = screen.getByRole('slider');
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    expect(seek).toHaveAttribute('aria-valuenow', '50');
    expect(onSeek).toHaveBeenLastCalledWith(50);
    fireEvent.click(screen.getByRole('button', { name: '15秒戻る' }));
    expect(onSeek).toHaveBeenLastCalledWith(35);
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    expect(seek).toHaveAttribute('aria-valuenow', '100');
    expect(onSeek).toHaveBeenLastCalledWith(100);
    onSeek.mockClear();
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    expect(onSeek).not.toHaveBeenCalled();
  });

  it('スキップ秒数を差し替えられる', () => {
    render(<AudioPlayer duration={100} backSeconds={10} forwardSeconds={60} />);
    expect(screen.getByRole('button', { name: '10秒戻る' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '60秒進む' })).toBeInTheDocument();
  });

  it('シークバーのキー操作で seekStep ずつ動く', () => {
    const onSeek = vi.fn();
    render(<AudioPlayer duration={100} defaultCurrentTime={10} seekStep={5} onSeek={onSeek} />);
    const seek = screen.getByRole('slider');
    fireEvent.keyDown(seek, { key: 'ArrowRight' });
    expect(seek).toHaveAttribute('aria-valuenow', '15');
    expect(onSeek).toHaveBeenLastCalledWith(15);
    fireEvent.keyDown(seek, { key: 'End' });
    expect(onSeek).toHaveBeenLastCalledWith(100);
  });

  it('制御: currentTime は利用側が持つ', () => {
    function Controlled() {
      const [t, setT] = useState(10);
      return <AudioPlayer duration={100} currentTime={t} onSeek={setT} />;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByText('0:40')).toBeInTheDocument();
  });

  it('制御: onSeek だけでは currentTime が動かない', () => {
    const onSeek = vi.fn();
    render(<AudioPlayer duration={100} currentTime={10} onSeek={onSeek} />);
    fireEvent.click(screen.getByRole('button', { name: '30秒進む' }));
    expect(onSeek).toHaveBeenCalledWith(40);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10');
  });

  it('currentTime が duration を超えても範囲内に丸めて表示する', () => {
    render(<AudioPlayer duration={60} currentTime={500} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '60');
  });

  it('再生速度ボタンが候補を循環する（既定は ×1 から）', () => {
    const onPlaybackRateChange = vi.fn();
    render(<AudioPlayer duration={100} onPlaybackRateChange={onPlaybackRateChange} />);
    const rate = screen.getByRole('button', { name: '再生速度 ×1' });
    expect(rate).toHaveTextContent('×1');
    fireEvent.click(rate);
    expect(onPlaybackRateChange).toHaveBeenLastCalledWith(1.25);
    expect(screen.getByRole('button', { name: '再生速度 ×1.25' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再生速度 ×1.25' }));
    fireEvent.click(screen.getByRole('button', { name: '再生速度 ×1.5' }));
    fireEvent.click(screen.getByRole('button', { name: '再生速度 ×2' }));
    expect(onPlaybackRateChange).toHaveBeenLastCalledWith(0.75);
  });

  it('制御: playbackRate は利用側が持つ。rates=[] なら速度ボタンを出さない', () => {
    const onPlaybackRateChange = vi.fn();
    const { rerender } = render(
      <AudioPlayer duration={100} playbackRate={1.5} onPlaybackRateChange={onPlaybackRateChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: '再生速度 ×1.5' }));
    expect(onPlaybackRateChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('button', { name: '再生速度 ×1.5' })).toBeInTheDocument();
    rerender(<AudioPlayer duration={100} rates={[]} />);
    expect(screen.queryByRole('button', { name: /再生速度/ })).not.toBeInTheDocument();
  });

  it('duration 未定のときはシークバーが無効で全体時間は --:--', () => {
    render(<AudioPlayer />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('--:--')).toBeInTheDocument();
  });

  it('disabled: すべてのボタンとシークバーが無効', () => {
    const onPlayingChange = vi.fn();
    render(<AudioPlayer duration={100} disabled onPlayingChange={onPlayingChange} />);
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
    expect(screen.getByRole('slider')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    expect(onPlayingChange).not.toHaveBeenCalled();
  });

  it('labels で読み上げ名を差し替えられ、className と属性が引き継がれる', () => {
    render(
      <AudioPlayer
        duration={100}
        className="extra"
        data-testid="p"
        labels={{ play: 'Play', seek: 'Position' }}
      />,
    );
    expect(screen.getByTestId('p')).toHaveClass('rgu-audio-player', 'extra');
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Position' })).toBeInTheDocument();
  });
});

describe('audio-player.css', () => {
  it('フォーカス表示と再生中の強調、無効表示をトークンで定義する', () => {
    expect(css).toMatch(/\.rgu-audio-player__button:focus-visible/);
    expect(css).toMatch(/\[aria-pressed='true'\]/);
    expect(css).toMatch(/\.rgu-audio-player__button:disabled/);
    expect(css).toMatch(/var\(--rgu-color-accent\)/);
  });
});
