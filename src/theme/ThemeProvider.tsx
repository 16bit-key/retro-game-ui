import type { HTMLAttributes } from 'react';

export const THEME_ATTRIBUTE = 'data-rgu-theme';

/** List of bundled theme ids (one-to-one with src/styles/themes/<id>.css; verified by tests). */
export const THEMES = ['classic-16', 'mono-4', 'midnight-16', 'onyx-16', 'azure-16', 'classic-8', 'mecha-8', 'vivid-16', 'pastel-16', 'cream-16', 'crimson-16', 'phosphor-16', 'royal-16', 'mist-16', 'crayon-16', 'pop-16', 'gothic-16', 'velocity-16', 'panel-16', 'signal-16'] as const;

/** Id of a bundled theme. */
export type ThemeId = (typeof THEMES)[number];

export const DEFAULT_THEME: ThemeId = 'classic-16';

export interface ThemeProviderProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Theme id (e.g. "classic-16"). Switches the token values of the elements below.
   * An id other than the bundled themes (a theme the consumer defined themselves) can also be passed.
   */
  theme?: ThemeId | (string & {});
}

/** A thin wrapper that just wraps its children in an element carrying the theme attribute. */
export function ThemeProvider({ theme = DEFAULT_THEME, children, ...rest }: ThemeProviderProps) {
  return (
    <div {...rest} {...{ [THEME_ATTRIBUTE]: theme }}>
      {children}
    </div>
  );
}
