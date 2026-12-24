import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Icon } from './Icon';
import { getIconPath, registerIcon, registerIcons, standardIconNames } from './icon-glyphs';

const svgOf = (container: HTMLElement) => container.querySelector('svg');

describe('Icon', () => {
  afterEach(() => vi.restoreAllMocks());

  it('登録済みの name から SVG を描き、パスを解決する', () => {
    const { container } = render(<Icon name="check" />);
    const svg = svgOf(container)!;
    expect(svg).toHaveClass('rgu-icon');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(svg).toHaveAttribute('fill', 'currentColor');
    expect(svg.querySelector('path')).toHaveAttribute('d', getIconPath('check'));
  });

  it('標準の印がすべて描画できる', () => {
    for (const name of standardIconNames) {
      const { container, unmount } = render(<Icon name={name} />);
      expect(svgOf(container)).not.toBeNull();
      unmount();
    }
    expect(standardIconNames).toEqual(
      expect.arrayContaining(['close', 'up', 'down', 'left', 'right', 'check', 'plus', 'minus', 'search', 'menu', 'play', 'stop', 'pause']),
    );
  });

  it('size 省略時は 1em、数値ならその値', () => {
    const { container, rerender } = render(<Icon name="plus" />);
    expect(svgOf(container)).toHaveAttribute('width', '1em');
    expect(svgOf(container)).toHaveAttribute('height', '1em');
    rerender(<Icon name="plus" size={32} />);
    expect(svgOf(container)).toHaveAttribute('width', '32');
    expect(svgOf(container)).toHaveAttribute('height', '32');
  });

  it('title が無ければ aria-hidden、あれば role=img と <title>', () => {
    const { container, rerender } = render(<Icon name="close" />);
    expect(svgOf(container)).toHaveAttribute('aria-hidden', 'true');
    expect(svgOf(container)).not.toHaveAttribute('role');
    expect(container.querySelector('title')).toBeNull();
    rerender(<Icon name="close" title="閉じる" />);
    expect(svgOf(container)).toHaveAttribute('role', 'img');
    expect(svgOf(container)).not.toHaveAttribute('aria-hidden');
    expect(container.querySelector('title')).toHaveTextContent('閉じる');
  });

  it('未登録の name は何も描かず console.warn を出す', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { container } = render(<Icon name="no-such-glyph" />);
    expect(container.firstChild).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('registerIcon / registerIcons で自前のパスを登録できる', () => {
    registerIcon('test-dot', 'M10 10h4v4h-4z');
    registerIcons({ 'test-a': 'M0 0h4v4H0z', 'test-b': 'M0 0h8v8H0z' });
    const { container } = render(<Icon name="test-dot" />);
    expect(container.querySelector('path')).toHaveAttribute('d', 'M10 10h4v4h-4z');
    expect(getIconPath('test-a')).toBe('M0 0h4v4H0z');
    expect(getIconPath('test-b')).toBe('M0 0h8v8H0z');
    registerIcon('test-dot', 'M1 1h2v2H1z');
    expect(getIconPath('test-dot')).toBe('M1 1h2v2H1z');
  });

  it('追加の属性とクラスを svg に渡す', () => {
    const { container } = render(<Icon name="stop" className="x" data-testid="i" />);
    expect(svgOf(container)).toHaveClass('rgu-icon', 'x');
    expect(svgOf(container)).toHaveAttribute('data-testid', 'i');
  });
});
