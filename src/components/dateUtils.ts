// @internal-module Internal sharing for date handling (not a public API; not exported from src/index.ts). Dates are handled as 'YYYY-MM-DD' strings and months as 'YYYY-MM', independent of time zone.

export const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export const toIso = (y: number, m: number, d: number) => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
export const toMonth = (y: number, m: number) => `${pad(y, 4)}-${pad(m)}`;

export type Ymd = { y: number; m: number; d: number };

/** Validates and splits 'YYYY-MM-DD'. Returns null for an invalid date (2/30, etc.). */
export function parseIso(text: string | null | undefined): Ymd | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text ?? '');
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return { y, m, d };
}

/** Validates and splits 'YYYY-MM'. */
export function parseMonth(text: string | null | undefined): { y: number; m: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(text ?? '');
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  return m >= 1 && m <= 12 ? { y, m } : null;
}

export function parseYear(text: string | null | undefined): number | null {
  return /^\d{4}$/.test(text ?? '') ? Number(text) : null;
}

export function todayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(iso: string, days: number): string {
  const p = parseIso(iso)!;
  const date = new Date(p.y, p.m - 1, p.d + days);
  return toIso(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function addMonths(y: number, m: number, months: number): { y: number; m: number } {
  const date = new Date(y, m - 1 + months, 1);
  return { y: date.getFullYear(), m: date.getMonth() + 1 };
}

export type GridDay = { date: string; day: number; outside: boolean };

/** Display grid of a month (a row per week). The first and last weeks are filled with days of the neighboring months. */
export function monthWeeks(y: number, m: number, weekStart: number): GridDay[][] {
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const total = Math.ceil((lead + new Date(y, m, 0).getDate()) / 7) * 7;
  const weeks: GridDay[][] = [];
  for (let i = 0; i < total; i += 1) {
    const date = new Date(y, m - 1, 1 - lead + i);
    const cell: GridDay = {
      date: toIso(date.getFullYear(), date.getMonth() + 1, date.getDate()),
      day: date.getDate(),
      outside: date.getMonth() !== m - 1,
    };
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1]!.push(cell);
  }
  return weeks;
}

/** Default weekday headings (Sunday start, one Japanese character each). */
export const DEFAULT_WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/** Rotates the weekday headings to start from weekStart (0 = Sunday). */
export function rotateWeekdays(weekdays: string[], weekStart: number): string[] {
  return weekdays.map((_, i) => weekdays[(i + weekStart) % 7]!);
}
