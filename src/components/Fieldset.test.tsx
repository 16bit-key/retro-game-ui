import { render, screen } from '@testing-library/react';
import { Fieldset } from './Fieldset';
import { Checkbox } from './Checkbox';

describe('Fieldset', () => {
  it('fieldset.rgu-fieldset に legend と中身を描画し、グループ名になる', () => {
    const { container } = render(
      <Fieldset legend="つうしん">
        <Checkbox label="あ" />
      </Fieldset>,
    );
    expect(container.firstElementChild?.tagName).toBe('FIELDSET');
    expect(container.firstElementChild).toHaveClass('rgu-fieldset');
    expect(screen.getByText('つうしん').tagName).toBe('LEGEND');
    expect(screen.getByText('つうしん')).toHaveClass('rgu-fieldset__legend');
    expect(screen.getByRole('group', { name: 'つうしん' })).toContainElement(screen.getByLabelText('あ'));
  });

  it('legend が無ければ legend 要素を出さない', () => {
    const { container } = render(<Fieldset aria-label="x">中身</Fieldset>);
    expect(container.querySelector('legend')).toBeNull();
  });

  it('disabled で配下のフォーム部品がまとめて無効になり、className は fieldset に付く', () => {
    const { container } = render(
      <Fieldset legend="つうしん" disabled className="mine">
        <Checkbox label="あ" />
      </Fieldset>,
    );
    expect(container.firstElementChild).toHaveClass('rgu-fieldset', 'mine');
    expect(screen.getByLabelText('あ')).toBeDisabled();
  });
});
