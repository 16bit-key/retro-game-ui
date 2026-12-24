import { render, screen } from '@testing-library/react';
import { Watermark } from './Watermark';

describe('Watermark', () => {
  it('中身を描画し、文字を count 個繰り返す（支援技術には隠す）', () => {
    render(
      <Watermark text="見本" count={5}>
        <p>ほんぶん</p>
      </Watermark>,
    );
    expect(screen.getByText('ほんぶん')).toBeInTheDocument();
    const layer = screen.getByTestId('watermark-layer');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer.querySelectorAll('.rgu-watermark__text')).toHaveLength(5);
  });

  it('角度と間隔を変数で受ける', () => {
    const { container } = render(<Watermark text="見本" angle={-30} gap="10px" count={1} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass('rgu-watermark');
    expect(root.style.getPropertyValue('--rgu-watermark-angle')).toBe('-30deg');
    expect(root.style.getPropertyValue('--rgu-watermark-gap')).toBe('10px');
  });

  it('間隔を省くと変数を上書きしない（トークン既定）', () => {
    const { container } = render(<Watermark text="見本" count={1} />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--rgu-watermark-gap')).toBe('');
  });
});
