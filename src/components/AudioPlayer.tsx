import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { SliderBase } from './Slider';
import { formatTime } from '../utils/formatTime';

export type AudioPlayerLabels = {
  play: string;
  pause: string;
  back: string;
  forward: string;
  rate: string;
  seek: string;
  playing: string;
};

const DEFAULT_LABELS: AudioPlayerLabels = {
  play: '再生',
  pause: '一時停止',
  back: '戻る',
  forward: '進む',
  rate: '再生速度',
  seek: '再生位置',
  playing: '再生中',
};

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

export type AudioPlayerProps = {
  /** When set, the playing state becomes controlled (the consumer owns it). */
  playing?: boolean;
  /** Initial playing state in uncontrolled mode (default false). */
  defaultPlaying?: boolean;
  /** Called with the next playing state when the play/pause button is pressed. The consumer actually plays or stops the audio. */
  onPlayingChange?: (playing: boolean) => void;
  /** Current position (seconds). Controlled mode when set. The consumer updates it to follow the audio's time. */
  currentTime?: number;
  /** Initial position in uncontrolled mode (seconds, default 0). */
  defaultCurrentTime?: number;
  /** Called with the new position (seconds) when seeking or skipping changes it. */
  onSeek?: (time: number) => void;
  /** Total duration (seconds). Omit when undetermined or unknown (the seek bar is disabled). */
  duration?: number;
  /** Playback rate. Controlled mode when set. */
  playbackRate?: number;
  /** Initial playback rate in uncontrolled mode (default is the 1 in rates, otherwise the first). */
  defaultPlaybackRate?: number;
  /** Called when the playback rate changes (cycles to the next candidate on each press). */
  onPlaybackRateChange?: (rate: number) => void;
  /** Candidate playback rates (default 0.75 / 1 / 1.25 / 1.5 / 2). An empty array hides the rate button. */
  rates?: number[];
  /** Seconds to go back (default 15). */
  backSeconds?: number;
  /** Seconds to go forward (default 30). */
  forwardSeconds?: number;
  /** Step for keyboard control of the seek bar (seconds, default 5). */
  seekStep?: number;
  /** Heading (track title, program name, etc.). */
  title?: ReactNode;
  /** A state that ignores interaction, such as while loading. */
  disabled?: boolean;
  /** Overrides for the accessible names of buttons and the like (partial overrides allowed). */
  labels?: Partial<AudioPlayerLabels>;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children' | 'title'>;

const RATES = [0.75, 1, 1.25, 1.5, 2];

/**
 * Control surface of an audio player (it holds no audio itself). Provides play/pause, ±seconds skip, a seek bar,
 * current position / total time, playback-rate switching, and a now-playing indicator as a set. State connects to the consumer's audio element through values and notifications.
 */
export function AudioPlayer({
  playing,
  defaultPlaying = false,
  onPlayingChange,
  currentTime,
  defaultCurrentTime = 0,
  onSeek,
  duration,
  playbackRate,
  defaultPlaybackRate,
  onPlaybackRateChange,
  rates = RATES,
  backSeconds = 15,
  forwardSeconds = 30,
  seekStep = 5,
  title,
  disabled = false,
  labels,
  className,
  ...rest
}: AudioPlayerProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [innerPlaying, setInnerPlaying] = useState(defaultPlaying);
  const [innerTime, setInnerTime] = useState(defaultCurrentTime);
  const [innerRate, setInnerRate] = useState(defaultPlaybackRate ?? (rates.includes(1) ? 1 : (rates[0] ?? 1)));

  const known = duration !== undefined && Number.isFinite(duration) && duration > 0;
  const limit = known ? duration : 0;
  const rawTime = currentTime !== undefined ? currentTime : innerTime;
  const safeTime = Number.isFinite(rawTime) ? Math.max(0, rawTime) : 0;
  const time = known ? Math.min(limit, safeTime) : safeTime;
  const isPlaying = playing !== undefined ? playing : innerPlaying;
  const rate = playbackRate !== undefined ? playbackRate : innerRate;
  const classes = ['rgu-audio-player', className].filter(Boolean).join(' ');

  const seek = (next: number) => {
    const clamped = known ? Math.min(limit, Math.max(0, next)) : Math.max(0, next);
    if (clamped === time) return;
    if (currentTime === undefined) setInnerTime(clamped);
    onSeek?.(clamped);
  };

  const toggle = () => {
    const next = !isPlaying;
    if (playing === undefined) setInnerPlaying(next);
    onPlayingChange?.(next);
  };

  const cycleRate = () => {
    const at = rates.indexOf(rate);
    const next = rates[(at + 1) % rates.length]!;
    if (playbackRate === undefined) setInnerRate(next);
    onPlaybackRateChange?.(next);
  };

  const rateText = `×${rate}`;

  return (
    <div
      {...rest}
      role="group"
      aria-label={rest['aria-label'] ?? (typeof title === 'string' ? title : undefined)}
      className={classes}
      data-playing={isPlaying ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {(has(title) || isPlaying) && (
        <div className="rgu-audio-player__head">
          {has(title) && <span className="rgu-audio-player__title">{title}</span>}
          {isPlaying && (
            <span className="rgu-audio-player__indicator" role="status">
              {text.playing}
            </span>
          )}
        </div>
      )}
      <SliderBase
        className="rgu-audio-player__seek"
        min={0}
        max={limit}
        step={seekStep}
        values={[time]}
        onValuesChange={([next]) => seek(next!)}
        thumbLabels={[text.seek]}
        formatValue={([v]) => formatTime(v!)}
        disabled={disabled || !known}
      />
      <div className="rgu-audio-player__times">
        <span className="rgu-audio-player__time">{formatTime(time)}</span>
        <span className="rgu-audio-player__time">{known ? formatTime(limit) : '--:--'}</span>
      </div>
      <div className="rgu-audio-player__controls">
        <button
          type="button"
          className="rgu-audio-player__button"
          aria-label={`${backSeconds}秒${text.back}`}
          disabled={disabled}
          onClick={() => seek(time - backSeconds)}
        >
          ◀◀ {backSeconds}
        </button>
        <button
          type="button"
          className="rgu-audio-player__button rgu-audio-player__play"
          aria-label={isPlaying ? text.pause : text.play}
          aria-pressed={isPlaying}
          disabled={disabled}
          onClick={toggle}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          className="rgu-audio-player__button"
          aria-label={`${forwardSeconds}秒${text.forward}`}
          disabled={disabled}
          onClick={() => seek(time + forwardSeconds)}
        >
          {forwardSeconds} ▶▶
        </button>
        {rates.length > 0 && (
          <button
            type="button"
            className="rgu-audio-player__button rgu-audio-player__rate"
            aria-label={`${text.rate} ${rateText}`}
            disabled={disabled}
            onClick={cycleRate}
          >
            {rateText}
          </button>
        )}
      </div>
    </div>
  );
}
