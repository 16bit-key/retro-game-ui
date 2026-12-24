import { fireEvent, render, screen } from '@testing-library/react';
import { Banner } from './Banner';
import type { BannerTone } from './Banner';

describe('Banner', () => {
  it('既定は info で role="status"、本文を text に描画する', () => {
    render(<Banner>おしらせ本文</Banner>);
    expect(screen.getByRole('status')).toHaveClass('rgu-banner', 'rgu-banner--info');
    expect(screen.getByText('おしらせ本文')).toHaveClass('rgu-banner__text');
  });

  it.each<[BannerTone, string]>([
    ['info', 'status'],
    ['success', 'status'],
    ['warning', 'status'],
    ['danger', 'alert'],
  ])('tone=%s のとき修飾クラスと role=%s になる', (tone, role) => {
    render(<Banner tone={tone}>x</Banner>);
    expect(screen.getByRole(role)).toHaveClass(`rgu-banner--${tone}`);
  });

  it('role を明示するとそちらを優先する', () => {
    render(
      <Banner tone="danger" role="status">
        x
      </Banner>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('title・icon・actions があるときだけ出す', () => {
    const { rerender } = render(<Banner>x</Banner>);
    expect(document.querySelector('.rgu-banner__title')).toBeNull();
    expect(document.querySelector('.rgu-banner__icon')).toBeNull();
    expect(document.querySelector('.rgu-banner__actions')).toBeNull();
    rerender(
      <Banner title="見出し" icon="!" actions={<button type="button">実行</button>}>
        x
      </Banner>,
    );
    expect(screen.getByText('見出し')).toHaveClass('rgu-banner__title');
    expect(document.querySelector('.rgu-banner__icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: '実行' }).closest('.rgu-banner__actions')).not.toBeNull();
  });

  it('onClose があるときだけ閉じるボタンを出し、押すと呼ばれる', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Banner>x</Banner>);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Banner onClose={onClose}>x</Banner>);
    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('className とその他の属性を受け渡す', () => {
    render(
      <Banner className="extra" data-testid="b">
        x
      </Banner>,
    );
    expect(screen.getByTestId('b')).toHaveClass('rgu-banner', 'extra');
  });
});
