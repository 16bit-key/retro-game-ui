import type { HTMLAttributes, ReactNode } from 'react';

export type StepperStep = {
  label: ReactNode;
  /** Supplementary description. */
  description?: ReactNode;
};

export type StepperProps = {
  steps: StepperStep[];
  /** Current step (0-based). Earlier steps are shown as complete and later ones as not yet reached. Switching steps is up to the consumer. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
} & HTMLAttributes<HTMLOListElement>;

/** Component that displays steps. It does not switch the content of each step. */
export function Stepper({ steps, current, orientation = 'horizontal', className, ...rest }: StepperProps) {
  const classes = ['rgu-stepper', `rgu-stepper--${orientation}`, className].filter(Boolean).join(' ');
  return (
    <ol {...rest} className={classes}>
      {steps.map((step, index) => {
        const state = index < current ? 'complete' : index === current ? 'current' : 'upcoming';
        return (
          <li
            key={index}
            className="rgu-stepper__step"
            data-state={state}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="rgu-stepper__marker" aria-hidden="true">
              {state === 'complete' ? null : index + 1}
            </span>
            <span className="rgu-stepper__body">
              <span className="rgu-stepper__label">
                {step.label}
                {state === 'complete' && <span className="rgu-stepper__sr">（完了）</span>}
              </span>
              {step.description !== undefined && <span className="rgu-stepper__description">{step.description}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
