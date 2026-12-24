import { readCss } from '../test/readCss';

const css = readCss('components/word-cloud.css');

/** From a selector string (one part of a comma-separated list), finds the rule whose body uses accent-text as color. */
function selectedRuleSelectors(): string[] {
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)];
  return rules
    .filter(([, , body]) => /color:\s*var\(--rgu-color-accent-text\)/.test(body ?? ''))
    .flatMap(([, selectors]) => (selectors ?? '').split(',').map((s) => s.trim()));
}

describe('word-cloud.css の選択中の色', () => {
  it('段階の色指定 [data-level] (0,2,0) に負けないよう、選択中のルールも [data-level] を持つ', () => {
    const selectors = selectedRuleSelectors();
    expect(selectors.length).toBeGreaterThan(0);
    for (const selector of selectors) {
      expect(selector).toContain('.rgu-word-cloud__word--selected');
      expect(selector).toContain('[data-level]');
    }
  });

  it('選択中のルール（詳細度 0,2,0 以上）が、段階 4・5 の色指定より後ろに書かれている', () => {
    const selectedAt = css.indexOf('.rgu-word-cloud__word--selected[data-level]');
    expect(selectedAt).toBeGreaterThan(css.indexOf(".rgu-word-cloud__word[data-level='4']"));
    expect(selectedAt).toBeGreaterThan(css.indexOf(".rgu-word-cloud__word[data-level='5']"));
  });
});
