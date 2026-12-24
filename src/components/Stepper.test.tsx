import { render, screen } from '@testing-library/react';
import { Stepper } from './Stepper';
import { ThemeProvider } from '../theme/ThemeProvider';
import { injectCss, resolveToken } from '../test/injectCss';
import { readCss } from '../test/readCss';

const classic16 = readCss('themes/classic-16.css');
const stepperCss = readCss('components/stepper.css');

const steps = [
  { label: 'なまえ', description: '名前を決める' },
  { label: 'そうび' },
  { label: 'かくにん' },
];

describe('Stepper', () => {
  it('順序付きリストで段を描画し、向きの修飾クラスが付く', () => {
    const { container } = render(<Stepper steps={steps} current={0} />);
    const list = container.firstElementChild!;
    expect(list.tagName).toBe('OL');
    expect(list).toHaveClass('rgu-stepper', 'rgu-stepper--horizontal');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('縦向きを指定できる', () => {
    const { container } = render(<Stepper steps={steps} current={0} orientation="vertical" />);
    expect(container.firstElementChild).toHaveClass('rgu-stepper--vertical');
  });

  it('完了・現在・未到達を data-state で分け、現在だけ aria-current="step"', () => {
    render(<Stepper steps={steps} current={1} />);
    const items = screen.getAllByRole('listitem');
    expect(items.map((el) => el.getAttribute('data-state'))).toEqual(['complete', 'current', 'upcoming']);
    expect(items.map((el) => el.getAttribute('aria-current'))).toEqual([null, 'step', null]);
  });

  it('完了の段は読み上げ用の補足が付き、番号は出さない', () => {
    render(<Stepper steps={steps} current={2} />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('（完了）');
    expect(items[1]).toHaveTextContent('（完了）');
    expect(items[2]).not.toHaveTextContent('（完了）');
    expect(items[0]!.querySelector('.rgu-stepper__marker')).toBeEmptyDOMElement();
    expect(items[2]!.querySelector('.rgu-stepper__marker')).toHaveTextContent('3');
  });

  it('補足の説明は指定した段にだけ出る', () => {
    render(<Stepper steps={steps} current={0} />);
    expect(screen.getByText('名前を決める')).toHaveClass('rgu-stepper__description');
    expect(document.querySelectorAll('.rgu-stepper__description')).toHaveLength(1);
  });

  it('current が範囲外でも壊れない（全完了／全未到達）', () => {
    const { rerender } = render(<Stepper steps={steps} current={99} />);
    expect(screen.getAllByRole('listitem').every((el) => el.getAttribute('data-state') === 'complete')).toBe(true);
    rerender(<Stepper steps={steps} current={-1} />);
    expect(screen.getAllByRole('listitem').every((el) => el.getAttribute('data-state') === 'upcoming')).toBe(true);
  });

  it('テーマ属性配下でトークンが効く', () => {
    injectCss(classic16 + stepperCss);
    render(
      <ThemeProvider>
        <Stepper steps={steps} current={0} />
      </ThemeProvider>,
    );
    expect(resolveToken(screen.getAllByRole('listitem')[0]!, '--rgu-color-accent')).not.toBe('');
  });
});
