import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { formatTime } from '../utils/formatTime';
import { Slider } from './Slider';

export type VideoPlayerLabels = {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  fullscreen: string;
  exitFullscreen: string;
  seek: string;
  live: string;
  error: string;
};

const defaultLabels: VideoPlayerLabels = {
  play: '再生',
  pause: '一時停止',
  mute: 'ミュート',
  unmute: 'ミュート解除',
  fullscreen: '全画面',
  exitFullscreen: '全画面を終了',
  seek: 'シーク',
  live: 'LIVE',
  error: '映像を読み込めません',
};

export type VideoPlayerProps = {
  /** URL of the video. */
  src?: string;
  /**
   * A ref to the inner video element. Used by the consumer to jump to a playback position (time jump),
   * e.g. `videoRef.current.currentTime = 30`. The ref to the outer div is the regular `ref`.
   */
  videoRef?: Ref<HTMLVideoElement>;
  /** URL of the still image shown before playback. */
  poster?: string;
  /** Playing state in controlled mode (the consumer owns the value). Uncontrolled if omitted. */
  playing?: boolean;
  /** Initial playing state in uncontrolled mode. */
  defaultPlaying?: boolean;
  /** Called when the playing state changes (button action or a change on the video side). */
  onPlayingChange?: (playing: boolean) => void;
  /** Muted state in controlled mode. */
  muted?: boolean;
  /** Initial muted state in uncontrolled mode. */
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  /** Called when the playback position (seconds) changes. Unified on the video's timeupdate, so even a seek action triggers it exactly once, via the video's notification. */
  onTimeChange?: (seconds: number) => void;
  /** Live video. Hides the seek bar and time, and shows a LIVE indicator. */
  live?: boolean;
  loop?: boolean;
  /** Shows the fullscreen button (default true). */
  allowFullscreen?: boolean;
  /** Ignores interaction. */
  disabled?: boolean;
  /** Element overlaid on the video (e.g. a long-press button). */
  children?: ReactNode;
  /** Element added at the right end of the control bar. */
  actions?: ReactNode;
  /** Overrides for the displayed text. */
  labels?: Partial<VideoPlayerLabels>;
  onEnded?: () => void;
  onError?: () => void;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onError'>;

const finiteOrZero = (n: number) => (Number.isFinite(n) ? n : 0);

const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
};

/** Video player. Has a control bar for play/pause, seek, mute, and fullscreen. `ref` reaches the outer div, `videoRef` reaches the video element. */
export const VideoPlayer = forwardRef<HTMLDivElement, VideoPlayerProps>(function VideoPlayer(props, ref) {
  return <VideoPlayerBase {...props} forwardedRef={ref} />;
});

function VideoPlayerBase({
  forwardedRef,
  videoRef: videoRefProp,
  src,
  poster,
  playing,
  defaultPlaying = false,
  onPlayingChange,
  muted,
  defaultMuted = false,
  onMutedChange,
  onTimeChange,
  live = false,
  loop,
  allowFullscreen = true,
  disabled = false,
  children,
  actions,
  labels,
  onEnded,
  onError,
  className,
  'aria-label': ariaLabel,
  ...rest
}: VideoPlayerProps & { forwardedRef?: Ref<HTMLDivElement> }) {
  const text = { ...defaultLabels, ...labels };
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const setFrame = useCallback(
    (node: HTMLDivElement | null) => {
      frameRef.current = node;
      assignRef(forwardedRef, node);
    },
    [forwardedRef],
  );
  const setVideo = useCallback(
    (node: HTMLVideoElement | null) => {
      videoRef.current = node;
      assignRef(videoRefProp, node);
    },
    [videoRefProp],
  );
  const [innerPlaying, setInnerPlaying] = useState(defaultPlaying);
  const [innerMuted, setInnerMuted] = useState(defaultMuted);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  const [full, setFull] = useState(false);
  const isPlaying = playing !== undefined ? playing : innerPlaying;
  const isMuted = muted !== undefined ? muted : innerMuted;
  const playingRef = useRef(isPlaying);
  playingRef.current = isPlaying;

  const command = (video: HTMLVideoElement, want: boolean) => {
    if (want && video.paused) {
      const result = video.play() as Promise<void> | undefined;
      result?.catch?.(() => syncPlaying(false));
    } else if (!want && !video.paused) {
      video.pause();
    }
  };

  // Reflect the playing state (controlled value / initial value) onto the video. If src changes during playback, the browser reloads and
  // becomes paused without firing a pause event, so re-request playback on src changes too.
  useEffect(() => {
    const video = videoRef.current;
    if (video) command(video, isPlaying);
  }, [isPlaying, src]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const onChange = () => setFull(frameRef.current !== null && document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Take changes on the video side (external causes, ending) into state. Do nothing if it equals the current value.
  const syncPlaying = (value: boolean) => {
    if (value === playingRef.current) return;
    if (playing === undefined) setInnerPlaying(value);
    onPlayingChange?.(value);
  };

  const togglePlay = () => {
    if (disabled) return;
    const next = !isPlaying;
    if (playing === undefined) setInnerPlaying(next);
    onPlayingChange?.(next);
  };

  const toggleMuted = () => {
    if (disabled) return;
    const next = !isMuted;
    if (muted === undefined) setInnerMuted(next);
    onMutedChange?.(next);
  };

  const toggleFullscreen = () => {
    if (disabled) return;
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenElement === frame) {
      void document.exitFullscreen?.();
    } else {
      const result = frame.requestFullscreen?.();
      result?.catch?.(() => undefined);
    }
  };

  const seek = (value: number) => {
    const video = videoRef.current;
    if (video) video.currentTime = value;
    setTime(value);
  };

  const classes = ['rgu-video', className].filter(Boolean).join(' ');
  const canSeek = !live && !disabled && duration > 0;

  return (
    <div
      {...rest}
      ref={setFrame}
      role="group"
      aria-label={ariaLabel ?? '映像プレイヤー'}
      aria-disabled={disabled ? true : undefined}
      className={classes}
      data-playing={isPlaying ? 'true' : undefined}
      data-live={live ? 'true' : undefined}
      data-fullscreen={full ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-error={failed ? 'true' : undefined}
    >
      <div className="rgu-video__screen">
        <video
          ref={setVideo}
          className="rgu-video__media"
          src={src}
          poster={poster}
          loop={loop}
          muted={isMuted}
          playsInline
          preload="metadata"
          onPlay={() => syncPlaying(true)}
          onPause={() => syncPlaying(false)}
          onEnded={() => {
            syncPlaying(false);
            onEnded?.();
          }}
          onTimeUpdate={(e) => {
            setTime(e.currentTarget.currentTime);
            onTimeChange?.(e.currentTarget.currentTime);
          }}
          onLoadedMetadata={(e) => {
            setFailed(false);
            setDuration(finiteOrZero(e.currentTarget.duration));
          }}
          onDurationChange={(e) => setDuration(finiteOrZero(e.currentTarget.duration))}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
        />
        {failed && (
          <div className="rgu-video__error" role="alert">
            {text.error}
          </div>
        )}
        {children && <div className="rgu-video__overlay">{children}</div>}
      </div>
      <div className="rgu-video__bar">
        <button
          type="button"
          className="rgu-video__button"
          aria-label={isPlaying ? text.pause : text.play}
          aria-pressed={isPlaying}
          disabled={disabled}
          onClick={togglePlay}
        >
          {isPlaying ? '▌▌' : '▶'}
        </button>
        {live ? (
          <>
            <span className="rgu-video__live">{text.live}</span>
            <span className="rgu-video__spacer" />
          </>
        ) : (
          <>
            <span className="rgu-video__time">{formatTime(time)}</span>
            <Slider
              className="rgu-video__seek"
              aria-label={text.seek}
              min={0}
              max={duration > 0 ? duration : 1}
              step={1}
              value={Math.min(time, duration > 0 ? duration : 0)}
              onValueChange={seek}
              disabled={!canSeek}
            />
            <span className="rgu-video__time">{formatTime(duration)}</span>
          </>
        )}
        <button
          type="button"
          className="rgu-video__button"
          aria-label={isMuted ? text.unmute : text.mute}
          aria-pressed={isMuted}
          disabled={disabled}
          onClick={toggleMuted}
        >
          {isMuted ? '♪×' : '♪'}
        </button>
        {actions}
        {allowFullscreen && (
          <button
            type="button"
            className="rgu-video__button"
            aria-label={full ? text.exitFullscreen : text.fullscreen}
            aria-pressed={full}
            disabled={disabled}
            onClick={toggleFullscreen}
          >
            {full ? '▣' : '□'}
          </button>
        )}
      </div>
    </div>
  );
}
