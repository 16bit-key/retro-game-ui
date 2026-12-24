import { fireEvent, render, screen } from '@testing-library/react';
import { Notification } from './Notification';
import type { NotificationTone } from './Notification';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const notificationCss = readCss('components/notification.css');

describe('Notification', () => {
  it('既定は info で role="status"、本文を body に描画する', () => {
    render(<Notification>セーブしました</Notification>);
    const el = screen.getByRole('status');
    expect(el).toHaveClass('rgu-notification', 'rgu-notification--info');
    expect(screen.getByText('セーブしました').closest('.rgu-notification__body')).not.toBeNull();
  });

  it.each<[NotificationTone, string]>([
    ['info', 'status'],
    ['success', 'status'],
    ['warning', 'status'],
    ['danger', 'alert'],
  ])('tone=%s のとき修飾クラスと role=%s になる', (tone, role) => {
    render(<Notification tone={tone}>x</Notification>);
    const el = screen.getByRole(role);
    expect(el).toHaveClass(`rgu-notification--${tone}`);
  });

  it('title があるときだけ見出しを出す', () => {
    const { rerender } = render(<Notification>x</Notification>);
    expect(document.querySelector('.rgu-notification__title')).toBeNull();
    rerender(<Notification title="おしらせ">x</Notification>);
    expect(screen.getByText('おしらせ')).toHaveClass('rgu-notification__title');
  });

  it('onClose があるときだけ閉じるボタンを出し、押すと呼ばれる', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Notification>x</Notification>);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Notification onClose={onClose}>x</Notification>);
    const button = screen.getByRole('button', { name: '閉じる' });
    expect(button).toHaveClass('rgu-notification__close');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(button.querySelector('svg')).toHaveAttribute('data-icon', 'close');
    fireEvent.click(button);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + notificationCss);
    render(
      <ThemeProvider>
        <Notification tone="warning">x</Notification>
      </ThemeProvider>,
    );
    const el = screen.getByRole('status');
    expect(resolveToken(el, '--rgu-color-warning')).toBe('#e8c33a');
    expect(resolveToken(el, '--rgu-color-success')).toBe('#43b04c');
  });
});
