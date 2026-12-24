/** For tests: injects a CSS string into the document (removed in afterEach). */
export function injectCss(css: string): void {
  const style = document.createElement('style');
  style.setAttribute('data-test', '');
  style.textContent = css;
  document.head.appendChild(style);
}

/**
 * For tests: resolves the value of a custom property.
 * jsdom's getComputedStyle does not handle custom property inheritance, so
 * it walks the declarations of rules matching the element and its ancestors, nearest element first.
 */
export function resolveToken(el: Element, name: string): string {
  for (let cur: Element | null = el; cur; cur = cur.parentElement) {
    for (const sheet of Array.from(document.styleSheets)) {
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule instanceof CSSStyleRule && cur.matches(rule.selectorText)) {
          const value = rule.style.getPropertyValue(name).trim();
          if (value) return value;
        }
      }
    }
  }
  return '';
}
