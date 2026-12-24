import { render, screen } from '@testing-library/react';
import { Divider } from './Divider';

describe('Divider', () => {
  it('既定は横向きの separator', () => {
    const { container } = render(<Divider />);
    expect(container.firstElementChild).toHaveClass('rgu-divider', 'rgu-divider--horizontal');
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
    expect(container.querySelector('.rgu-divider__label')).toBeNull();
  });

  it('横向きではラベルを中央に置ける', () => {
    const { container } = render(<Divider>または</Divider>);
    expect(container.firstElementChild).toHaveClass('rgu-divider--labelled');
    expect(screen.getByText('または')).toHaveClass('rgu-divider__label');
  });

  it('縦向きは aria-orientation=vertical でラベルを持たない', () => {
    const { container } = render(<Divider orientation="vertical">ラベル</Divider>);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    expect(container.firstElementChild).toHaveClass('rgu-divider--vertical');
    expect(container.firstElementChild).not.toHaveClass('rgu-divider--labelled');
    expect(screen.queryByText('ラベル')).not.toBeInTheDocument();
  });
});
