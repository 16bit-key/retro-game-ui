import type { ComponentType } from 'react';

// Types and data shared by the sections of the demo page (demo/main.tsx). Sections go in demo/main/<Name>.tsx (one file per section).

/** The meta that a section file exports. Sections are ordered by ascending order (by file name when equal). */
export type DemoSectionMeta = { order: number };

/** One section file (the default export is the section's component). Collected by demo/main/registry.ts (auto-generated). */
export type DemoSectionEntry = { default: ComponentType; meta: DemoSectionMeta };

/** A single-color SVG with no external requests (data: URL). Landscape 160×100. */
export const wideSwatch = (color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><rect width="160" height="100" fill="${color}"/></svg>`)}`;
