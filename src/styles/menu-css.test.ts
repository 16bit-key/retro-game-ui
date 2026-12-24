import { readCss } from '../test/readCss';

const menuCss = readCss('components/menu.css');

describe('menu.css の選択グリッド様式', () => {
  it('無効かつ選択中の項目は枠色を通常の項目枠色に戻す', () => {
    const rule = menuCss.match(
      /\.rgu-menu__item\[aria-disabled='true'\]\[aria-selected='true'\]\s*\{([^}]*)\}/,
    );
    expect(rule).not.toBeNull();
    expect(rule![1]).toMatch(/border-color:\s*var\(--rgu-menu-item-border-color,\s*transparent\)/);
  });

  it('選択グリッド用の4トークンの var() にフォールバックが付いている', () => {
    const expected = [
      'var(--rgu-menu-item-gap, 0)',
      'var(--rgu-menu-item-border-width, 0)',
      'var(--rgu-menu-item-border-color, transparent)',
      'var(--rgu-menu-item-selected-border-color, transparent)',
    ];
    for (const value of expected) expect(menuCss).toContain(value);
    for (const token of ['gap', 'border-width', 'border-color', 'selected-border-color']) {
      expect(menuCss).not.toContain(`var(--rgu-menu-item-${token})`);
    }
  });
});
