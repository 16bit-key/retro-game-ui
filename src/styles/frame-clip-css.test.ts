import { readCss } from '../test/readCss';

/**
 * For components where a band or background touches the inside of a rounded border, clip with
 * overflow: hidden on the border side so the inner corners do not stick out past its rounded corners (#166. Unified with the approach Card and Gauge already use).
 */
const cases: Array<{ file: string; selector: string; inner: string }> = [
  { file: 'components/transfer.css', selector: '.rgu-transfer__list', inner: '__head の帯' },
  { file: 'components/table.css', selector: '.rgu-table', inner: 'th の帯' },
  { file: 'components/data-table.css', selector: '.rgu-data-table__table', inner: 'th の帯と選択行の地' },
  { file: 'components/combo-core.css', selector: '.rgu-combo__list', inner: '端の候補の地' },
  { file: 'components/picker-core.css', selector: '.rgu-picker__panel', inner: '端の項目の地' },
  { file: 'components/expansion-panels.css', selector: '.rgu-expansion__item', inner: '__header の帯' },
  { file: 'components/descriptions.css', selector: '.rgu-descriptions__list', inner: '端のペアのセルの地' },
  { file: 'components/rich-text-editor.css', selector: '.rgu-rte__box', inner: '__toolbar の帯' },
  { file: 'components/video-player.css', selector: '.rgu-video', inner: '__screen の地' },
];

function ruleBody(css: string, selector: string): string | null {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = css.match(new RegExp(`${escaped}(?=[\\s,{])[^,{}]*(,[^,{}]*)*\\{([^}]*)\\}`));
  return m ? (m[2] ?? null) : null;
}

describe('角丸枠の内側の切り取り（#166）', () => {
  for (const c of cases) {
    it(`${c.selector} は overflow: hidden で ${c.inner}を切り取る`, () => {
      const css = readCss(c.file);
      const body = ruleBody(css, c.selector);
      expect(body, `${c.file} に ${c.selector} の規則が無い`).not.toBeNull();
      expect(body!).toMatch(/overflow:\s*hidden/);
    });
  }
});
