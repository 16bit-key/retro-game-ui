import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { SliderBase, snapToStep } from './Slider';

export type RangeSliderProps = {
  /** When given, controlled mode. [lower, upper]. */
  value?: [number, number];
  /** Initial value in uncontrolled mode (defaults to [min, max]). */
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  /** Show the current range in the heading row. */
  showValue?: boolean;
  /** Accessible names of the two thumbs (default is "最小値" / "最大値", i.e. minimum / maximum). */
  thumbLabels?: [string, string];
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

/** Range selection with two thumbs. Shares the same foundation as Slider, and the thumbs do not cross each other. */
export function RangeSlider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue,
  thumbLabels = ['最小値', '最大値'],
  disabled,
  className,
  ...rest
}: RangeSliderProps) {
  const [inner, setInner] = useState<[number, number]>(defaultValue ?? [min, max]);
  const raw = value !== undefined ? value : inner;
  const low = snapToStep(Math.min(raw[0], raw[1]), min, max, step);
  const high = snapToStep(Math.max(raw[0], raw[1]), min, max, step);
  return (
    <SliderBase
      {...rest}
      min={min}
      max={max}
      step={step}
      values={[low, high]}
      onValuesChange={([a, b]) => {
        const next: [number, number] = [a!, b!];
        if (value === undefined) setInner(next);
        onValueChange?.(next);
      }}
      thumbLabels={thumbLabels}
      label={label}
      showValue={showValue}
      formatValue={([a, b]) => `${a} – ${b}`}
      disabled={disabled}
      className={className}
    />
  );
}
