import { useEffect, useState } from 'react';
import type { CSSProperties, SVGAttributes } from 'react';
import { defaultSpritePalette, getSprite, TRANSPARENT_CELLS } from './sprite-glyphs';

export type SpriteIconProps = {
  /** Name of a registered pixel-art sprite. */
  name: string;
  /** How many px each dot is drawn at (rounded to an integer; minimum 1). An integer-multiple enlargement that keeps the pixelated look. Default 2. */
  scale?: number;
  /** Per-symbol color overrides (this instance only). */
  palette?: Record<string, string>;
  /** Name for screen readers. If absent, treated as decorative (aria-hidden). */
  title?: string;
  /** When true, enables frame animation (default false = still image). Glyphs without frames, and settings that reduce motion (prefers-reduced-motion), stay still on the first frame. The reduce-motion setting is evaluated only once at render time and does not follow OS setting changes while running. */
  animate?: boolean;
  /** Interval between animation frames (ms). Default 400, minimum 16. */
  frameMs?: number;
} & Omit<SVGAttributes<SVGSVGElement>, 'name' | 'children' | 'viewBox'>;

type Run = { x: number; y: number; w: number; key: string };

// Trade-off: evaluated only once at render time. Even if the OS "reduce motion" setting changes while running,
// it is not followed until the next re-render (the matchMedia change event is not subscribed to).
const reducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function toRuns(grid: readonly string[]): Run[] {
  const runs: Run[] = [];
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x]!;
      if (TRANSPARENT_CELLS.includes(key)) {
        x += 1;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === key) w += 1;
      runs.push({ x, y, w, key });
      x += w;
    }
  });
  return runs;
}

/** Pixel art drawn from a grid + palette. Colors follow the theme tokens by default. An unregistered name draws nothing. */
export function SpriteIcon({
  name,
  scale = 2,
  palette,
  title,
  animate = false,
  frameMs = 400,
  className,
  ...rest
}: SpriteIconProps) {
  const glyph = getSprite(name);
  const frameCount = glyph?.frames?.length ?? 1;
  const running = animate && frameCount > 1 && !reducedMotion();
  const [frame, setFrame] = useState(0);
  const interval = Math.max(16, frameMs);

  useEffect(() => {
    // Start from the first frame when name changes too (name is included in the dependencies)
    setFrame(0);
    if (!running) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % frameCount), interval);
    return () => clearInterval(id);
  }, [name, running, frameCount, interval]);

  if (glyph === undefined) {
    console.warn(`[SpriteIcon] 未登録の name です: ${name}`);
    return null;
  }
  const grid = running ? (glyph.frames![frame % frameCount] ?? glyph.grid) : glyph.grid;
  const unit = Math.max(1, Math.round(scale));
  const cols = glyph.grid[0]!.length;
  const rows = glyph.grid.length;
  const colors: Record<string, string | undefined> = { ...defaultSpritePalette, ...glyph.palette, ...palette };
  const classes = ['rgu-sprite', className].filter(Boolean).join(' ');
  const a11y = title ? { role: 'img' } : { 'aria-hidden': true as const };
  return (
    <svg
      focusable="false"
      {...a11y}
      {...rest}
      className={classes}
      width={cols * unit}
      height={rows * unit}
      viewBox={`0 0 ${cols} ${rows}`}
      shapeRendering="crispEdges"
      data-sprite={name}
    >
      {title ? <title>{title}</title> : null}
      {toRuns(grid).map((r) => {
        const color = colors[r.key];
        const style: CSSProperties | undefined = color ? { fill: color } : undefined;
        return <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} style={style} data-cell={r.key} />;
      })}
    </svg>
  );
}
