import { useEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type SlideWindowPane = { value: string; content: ReactNode };

export type SlideWindowProps = {
  panes: SlideWindowPane[];
  /** The value of the pane to show. It has no headings, so switching is done by the consumer. */
  value: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'>;

/** Container that switches what it shows according to a value. Has no headings (the difference from Tabs). The slide direction is decided by the order of panes, and the duration of the horizontal movement is a token. */
export function SlideWindow({ panes, value, className, ...rest }: SlideWindowProps) {
  const classes = ['rgu-slide-window', className].filter(Boolean).join(' ');
  const index = panes.findIndex((p) => p.value === value);
  const previous = useRef(index);
  // Compare with the previous position to decide whether it came from before or after.
  const direction = index > previous.current ? 'forward' : index < previous.current ? 'backward' : 'none';
  // Do not write the previous value during render; record it after commit (so the direction does not wobble even with StrictMode's double render).
  useEffect(() => {
    previous.current = index;
  }, [index]);
  const pane = panes[index];

  return (
    <div {...rest} className={classes}>
      {pane && (
        // When value changes, it is rebuilt as a different element, and the enter animation runs.
        <div key={pane.value} className="rgu-slide-window__pane" data-direction={direction}>
          {pane.content}
        </div>
      )}
    </div>
  );
}
