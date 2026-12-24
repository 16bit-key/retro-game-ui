import { useId, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent } from 'react';

export type VennSet = {
  id: string;
  label: string;
};

export type VennIntersection = {
  /** Ids of the overlapping sets (2 or more, in any order). */
  sets: string[];
  /** Text shown in the overlap (a count, etc.). */
  label?: string | number;
};

export type VennDiagramProps = {
  /** The sets. 2 to 3 (the 4th and later are ignored). */
  sets: VennSet[];
  /** Definition of the overlaps. Only declared overlaps become independent regions (targets of selection and labels). */
  intersections?: VennIntersection[];
  /** Makes regions selectable. Regions become toggle buttons (aria-pressed). */
  selectable?: boolean;
  /** Key of the selected region (controlled). A set uses its id; an overlap is its ids joined by commas (in set order). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  disabled?: boolean;
  /** Accessible name of the whole figure (required). */
  'aria-label': string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'aria-label'>;

type Circle = { cx: number; cy: number };

const RADIUS = { 2: 60, 3: 55 } as const;
const CIRCLES: Record<2 | 3, Circle[]> = {
  2: [
    { cx: 90, cy: 100 },
    { cx: 150, cy: 100 },
  ],
  3: [
    { cx: 90, cy: 80 },
    { cx: 150, cy: 80 },
    { cx: 120, cy: 132 },
  ],
};

/** Where to place the text for each region (the key is the set indices joined together). */
const LABEL_POS: Record<2 | 3, Record<string, [number, number]>> = {
  2: { '0': [62, 100], '1': [178, 100], '01': [120, 100] },
  3: {
    '0': [66, 64],
    '1': [174, 64],
    '2': [120, 164],
    '01': [120, 58],
    '02': [92, 112],
    '12': [148, 112],
    '012': [120, 90],
  },
};

/** Venn diagram (2 to 3 sets). Regions can be selected, and the selected state is expressed with aria-pressed. */
export function VennDiagram({
  sets,
  intersections = [],
  selectable = false,
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...rest
}: VennDiagramProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [inner, setInner] = useState<string | null>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;

  const shown = sets.slice(0, 3);
  const n = shown.length;
  const classes = ['rgu-venn', className].filter(Boolean).join(' ');

  if (n < 2) {
    return <div {...rest} role="img" aria-label={ariaLabel} className={classes} />;
  }
  const kind = n as 2 | 3;
  const r = RADIUS[kind];
  const circles = CIRCLES[kind];
  const positions = LABEL_POS[kind];
  const interactive = selectable && !disabled;

  const indexOf = (id: string) => shown.findIndex((s) => s.id === id);

  // Normalize the declared overlaps into set order (unknown ids, duplicates, and fewer than 2 members are discarded).
  const overlaps = new Map<string, { idx: number[]; label?: string | number }>();
  for (const it of intersections) {
    const idx = [...new Set(it.sets.map(indexOf))].sort((a, b) => a - b);
    if (idx.length < 2 || idx.includes(-1)) continue;
    overlaps.set(idx.join(''), { idx, label: it.label });
  }
  const pairs = [...overlaps.entries()].filter(([, o]) => o.idx.length === 2);
  const triple = overlaps.get('012');

  const select = (key: string) => {
    if (!interactive) return;
    const next = current === key ? null : key;
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  const regionProps = (key: string, name: string) => {
    const pressed = current === key;
    if (!selectable) return { className: 'rgu-venn__region' };
    return {
      className: 'rgu-venn__region rgu-venn__region--selectable',
      role: 'button' as const,
      tabIndex: interactive ? 0 : -1,
      'aria-label': name,
      'aria-pressed': pressed,
      'aria-disabled': disabled ? true : undefined,
      'data-selected': pressed ? '' : undefined,
      onClick: () => select(key),
      onKeyDown: (e: KeyboardEvent<SVGGElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(key);
        }
      },
    };
  };

  const clipId = (i: number) => `${uid}-clip-${i}`;
  const keyOf = (idx: number[]) => idx.map((i) => shown[i]!.id).join(',');
  const nameOf = (idx: number[], label?: string | number) =>
    [idx.map((i) => shown[i]!.label).join('・'), label === undefined ? null : String(label)]
      .filter(Boolean)
      .join(' ');

  const text = (idx: number[], label: string | number | undefined, extra?: string) => {
    if (label === undefined || label === '') return null;
    const [x, y] = positions[idx.join('')]!;
    return (
      <text x={x} y={y} className={`rgu-venn__text${extra ? ` ${extra}` : ''}`} textAnchor="middle" dominantBaseline="middle">
        {label}
      </text>
    );
  };

  return (
    <div
      {...rest}
      role="group"
      aria-label={ariaLabel}
      data-disabled={disabled ? '' : undefined}
      className={classes}
    >
      <svg viewBox="0 0 240 200" className="rgu-venn__svg" focusable="false">
        <defs>
          {circles.map((c, i) => (
            <clipPath key={i} id={clipId(i)}>
              <circle cx={c.cx} cy={c.cy} r={r} />
            </clipPath>
          ))}
        </defs>

        {shown.map((s, i) => {
          const c = circles[i]!;
          return (
            <g key={s.id} {...regionProps(s.id, s.label)} data-set={i + 1}>
              <circle cx={c.cx} cy={c.cy} r={r} className="rgu-venn__shape rgu-venn__shape--set" />
              {text([i], s.label, 'rgu-venn__text--set')}
            </g>
          );
        })}

        {pairs.map(([k, o]) => {
          const [a, b] = o.idx as [number, number];
          const cb = circles[b]!;
          return (
            <g key={k} {...regionProps(keyOf(o.idx), nameOf(o.idx, o.label))}>
              <g clipPath={`url(#${clipId(a)})`}>
                <circle cx={cb.cx} cy={cb.cy} r={r} className="rgu-venn__shape rgu-venn__shape--overlap" />
              </g>
              {text(o.idx, o.label)}
            </g>
          );
        })}

        {triple && (
          <g {...regionProps(keyOf([0, 1, 2]), nameOf([0, 1, 2], triple.label))}>
            <g clipPath={`url(#${clipId(0)})`}>
              <g clipPath={`url(#${clipId(1)})`}>
                <circle cx={circles[2]!.cx} cy={circles[2]!.cy} r={r} className="rgu-venn__shape rgu-venn__shape--overlap" />
              </g>
            </g>
            {text([0, 1, 2], triple.label)}
          </g>
        )}
      </svg>
    </div>
  );
}
