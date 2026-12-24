import type { ComponentType, ReactNode } from 'react';

// Types, components, and data shared by the showcase cells (demo/showcase.tsx). Cells go in demo/showcase/<ComponentName>.tsx (one file per component).

/** Categories on the page (in display order). */
export const CATEGORIES = [
  { id: 'layout', label: 'Layout' },
  { id: 'windows', label: 'Window, Menu' },
  { id: 'form', label: 'Form basics' },
  { id: 'select', label: 'Selection inputs' },
  { id: 'picker', label: 'Pickers' },
  { id: 'basic', label: 'Display basics' },
  { id: 'data', label: 'Advanced display and data' },
  { id: 'feedback', label: 'Feedback' },
] as const;

export type ShowcaseCategory = (typeof CATEGORIES)[number]['id'];

/** The meta that a cell file exports. Cells are ordered within a category by ascending order (by file name when equal). */
export type ShowcaseCellMeta = { category: ShowcaseCategory; order: number };

/** One cell file (the default export is the cell's component). Collected by demo/showcase/registry.ts (auto-generated). */
export type ShowcaseCellEntry = { default: ComponentType; meta: ShowcaseCellMeta };

/** Component cell: a label with the English name + an interactive sample. */
export function Cell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="sc-cell" data-component={name}>
      <h3 className="sc-label">{name}</h3>
      <div className="sc-body">{children}</div>
    </section>
  );
}

/** A single-color SVG with no external requests (data: URL). */
export const swatch = (fill: string, w = 160, h = 100) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${fill}"/></svg>`)}`;

export const ITEM_OPTIONS = [
  { value: 'sword', label: 'Copper Sword' },
  { value: 'shield', label: 'Copper Shield' },
  { value: 'herb', label: 'Medicinal Herb' },
  { value: 'potion', label: 'Healing Potion' },
  { value: 'key', label: 'Old Key', disabled: true },
];

export const TRAIT_OPTIONS = [
  { value: 'fire', label: 'Fire' },
  { value: 'ice', label: 'Ice' },
  { value: 'wind', label: 'Wind' },
  { value: 'dark', label: 'Darkness', disabled: true },
];

export const PARTY_OPTIONS = [
  { value: 'hero', label: 'Hero' },
  { value: 'mage', label: 'Mage' },
  { value: 'monk', label: 'Cleric' },
  { value: 'thief', label: 'Thief', disabled: true },
];
