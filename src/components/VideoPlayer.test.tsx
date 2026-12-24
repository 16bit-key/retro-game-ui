import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { VideoPlayer } from './VideoPlayer';

const video = (container: HTMLElement) => container.querySelector('video') as HTMLVideoElement;

function stubMedia() {
  const play = vi.fn().mockResolvedValue(undefined);
  const pause = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, 'paused', { value: false, configurable: true });
    return play();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, 'paused', { value: true, configurable: true });
    pause();
  });
  return { play, pause };
}

afterEach(() => vi.restoreAllMocks());

describe('VideoPlayer', () => {
  it('group として描画し、既定の操作バーを持つ', () => {
    render(<VideoPlayer aria-label="録画" />);
    const root = screen.getByRole('group', { name: '録画' });
    expect(root).toHaveClass('rgu-video');
    expect(screen.getByRole('button', { name: '再生' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'ミュート' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '全画面' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'シーク' })).toBeInTheDocument();
  });

  it('非制御: 再生ボタンで状態が切り替わり onPlayingChange が呼ばれる', () => {
    stubMedia();
    const onPlayingChange = vi.fn();
    const { container } = render(<VideoPlayer onPlayingChange={onPlayingChange} />);
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: '一時停止' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.firstElementChild).toHaveAttribute('data-playing', 'true');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '一時停止' }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  it('play が失敗したら再生状態が false に戻る', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    const onPlayingChange = vi.fn();
    const { container } = render(<VideoPlayer onPlayingChange={onPlayingChange} />);
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    await waitFor(() => expect(onPlayingChange).toHaveBeenLastCalledWith(false));
    expect(screen.getByRole('button', { name: '再生' })).toHaveAttribute('aria-pressed', 'false');
    expect(container.firstElementChild).not.toHaveAttribute('data-playing');
  });

  it('defaultPlaying で再生状態から始まる', () => {
    stubMedia();
    render(<VideoPlayer defaultPlaying />);
    expect(screen.getByRole('button', { name: '一時停止' })).toBeInTheDocument();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
  });

  it('制御: playing は利用側の値に従い、ボタンは通知だけする', () => {
    stubMedia();
    const onPlayingChange = vi.fn();
    const { rerender } = render(<VideoPlayer playing={false} onPlayingChange={onPlayingChange} />);
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: '再生' })).toBeInTheDocument();
    rerender(<VideoPlayer playing onPlayingChange={onPlayingChange} />);
    expect(screen.getByRole('button', { name: '一時停止' })).toBeInTheDocument();
  });

  it('映像側の pause／ended を状態へ取り込む', () => {
    stubMedia();
    const onPlayingChange = vi.fn();
    const onEnded = vi.fn();
    const { container } = render(<VideoPlayer defaultPlaying onPlayingChange={onPlayingChange} onEnded={onEnded} />);
    fireEvent.pause(video(container));
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: '再生' })).toBeInTheDocument();
    fireEvent.ended(video(container));
    expect(onEnded).toHaveBeenCalledTimes(1);
  });

  it('再生中に src を変えると、読み込みで止まった映像へ再生を再要求する', () => {
    stubMedia();
    const { container, rerender } = render(<VideoPlayer src="a.mp4" defaultPlaying />);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    // When src changes the browser resets to paused, but no pause event is fired
    Object.defineProperty(video(container), 'paused', { value: true, configurable: true });
    rerender(<VideoPlayer src="b.mp4" defaultPlaying />);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: '一時停止' })).toBeInTheDocument();
  });

  it('videoRef が video 要素へ届き、currentTime の設定で時刻ジャンプできる', () => {
    const videoRef = createRef<HTMLVideoElement>();
    const { container } = render(<VideoPlayer videoRef={videoRef} />);
    expect(videoRef.current).toBe(video(container));
    videoRef.current!.currentTime = 42;
    fireEvent.timeUpdate(videoRef.current!);
    expect(screen.getByText('0:42')).toBeInTheDocument();
  });

  it('ref（オブジェクト・関数）は外枠 div へ届き、videoRef と両立する', () => {
    const ref = createRef<HTMLDivElement>();
    const videoRef = createRef<HTMLVideoElement>();
    const { container, unmount } = render(<VideoPlayer ref={ref} videoRef={videoRef} />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(videoRef.current).toBe(video(container));
    unmount();
    expect(ref.current).toBeNull();
    const callback = vi.fn();
    render(<VideoPlayer ref={callback} />);
    expect(callback).toHaveBeenCalledWith(expect.any(HTMLDivElement));
  });

  it('ミュート: 非制御と制御の両方で切り替わる', () => {
    const onMutedChange = vi.fn();
    const { rerender, container } = render(<VideoPlayer onMutedChange={onMutedChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'ミュート' }));
    expect(onMutedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: 'ミュート解除' })).toHaveAttribute('aria-pressed', 'true');
    expect(video(container).muted).toBe(true);
    rerender(<VideoPlayer muted={false} onMutedChange={onMutedChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'ミュート' }));
    expect(onMutedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: 'ミュート' })).toBeInTheDocument();
  });

  it('メタデータ読み込みで長さを表示し、シークで currentTime が動き onTimeChange は timeupdate で 1 回だけ呼ばれる', () => {
    const onTimeChange = vi.fn();
    const { container } = render(<VideoPlayer onTimeChange={onTimeChange} />);
    const v = video(container);
    Object.defineProperty(v, 'duration', { value: 125, configurable: true });
    fireEvent.loadedMetadata(v);
    expect(screen.getByText('2:05')).toBeInTheDocument();
    const thumb = screen.getByRole('slider', { name: 'シーク' });
    expect(thumb).toHaveAttribute('aria-valuemax', '125');
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onTimeChange).not.toHaveBeenCalled();
    expect(v.currentTime).toBe(1);
    fireEvent.timeUpdate(v);
    expect(onTimeChange).toHaveBeenCalledTimes(1);
    expect(onTimeChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText('0:01')).toBeInTheDocument();
  });

  it('timeupdate で現在時刻を表示する', () => {
    const { container } = render(<VideoPlayer />);
    const v = video(container);
    Object.defineProperty(v, 'currentTime', { value: 61, configurable: true, writable: true });
    fireEvent.timeUpdate(v);
    expect(screen.getByText('1:01')).toBeInTheDocument();
  });

  it('live ではシークバーと時刻を隠し LIVE を出す', () => {
    const { container } = render(<VideoPlayer live />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
    expect(screen.queryByRole('slider')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('data-live', 'true');
  });

  it('読み込み失敗で alert と onError', () => {
    const onError = vi.fn();
    const { container } = render(<VideoPlayer onError={onError} />);
    fireEvent.error(video(container));
    expect(screen.getByRole('alert')).toHaveTextContent('映像を読み込めません');
    expect(onError).toHaveBeenCalledTimes(1);
    expect(container.firstElementChild).toHaveAttribute('data-error', 'true');
  });

  it('全画面ボタンで枠の requestFullscreen を呼び、allowFullscreen=false で隠せる', () => {
    const request = vi.fn().mockResolvedValue(undefined);
    const { container, rerender } = render(<VideoPlayer />);
    (container.firstElementChild as HTMLElement).requestFullscreen = request;
    fireEvent.click(screen.getByRole('button', { name: '全画面' }));
    expect(request).toHaveBeenCalledTimes(1);
    rerender(<VideoPlayer allowFullscreen={false} />);
    expect(screen.queryByRole('button', { name: '全画面' })).toBeNull();
  });

  it('children を映像に重ね、actions を操作バーへ足す', () => {
    render(
      <VideoPlayer actions={<button type="button">はなす</button>}>
        <span>重ね</span>
      </VideoPlayer>,
    );
    expect(screen.getByText('重ね').parentElement).toHaveClass('rgu-video__overlay');
    expect(screen.getByRole('button', { name: 'はなす' }).parentElement).toHaveClass('rgu-video__bar');
  });

  it('labels で文言を差し替えられる', () => {
    render(<VideoPlayer labels={{ play: 'Play', seek: 'Seek' }} />);
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Seek' })).toBeInTheDocument();
  });

  it('disabled では操作できない', () => {
    const onPlayingChange = vi.fn();
    const { container } = render(<VideoPlayer disabled onPlayingChange={onPlayingChange} />);
    expect(container.firstElementChild).toHaveAttribute('aria-disabled', 'true');
    for (const b of screen.getAllByRole('button')) expect(b).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    expect(onPlayingChange).not.toHaveBeenCalled();
  });
});
