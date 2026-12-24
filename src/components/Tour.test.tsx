import { fireEvent, render, screen } from '@testing-library/react';
import { Tour } from './Tour';

const steps = [
  { target: 'tour-a', title: 'はじめに', content: '一つめの説明' },
  { target: 'tour-b', content: '二つめの説明', placement: 'top' as const },
  { target: 'tour-missing', content: '三つめの説明' },
];

function Targets() {
  return (
    <div>
      <button id="tour-a">A</button>
      <button id="tour-b">B</button>
    </div>
  );
}

const rect = (el: HTMLElement, box: { top: number; left: number; width: number; height: number }) => {
  el.getBoundingClientRect = () =>
    ({ ...box, right: box.left + box.width, bottom: box.top + box.height, x: box.left, y: box.top, toJSON: () => ({}) }) as DOMRect;
};

describe('Tour', () => {
  it('閉じているときは何も描画しない', () => {
    const { container } = render(<Tour steps={steps} open={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('現在の段階の吹き出しを出し、タイトルで名付け、位置表示とフォーカスを持つ', () => {
    render(
      <>
        <Targets />
        <Tour steps={steps} open />
      </>,
    );
    const bubble = screen.getByRole('dialog', { name: 'はじめに' });
    expect(bubble).toHaveFocus();
    expect(screen.getByText('一つめの説明')).toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '前へ' })).toBeDisabled();
  });

  it('タイトルが無い段階は位置を名前にする', () => {
    render(
      <>
        <Targets />
        <Tour steps={steps} open defaultStep={1} />
      </>,
    );
    expect(screen.getByRole('dialog', { name: 'ガイド 2 / 3' })).toBeInTheDocument();
  });

  it('対象の位置（getBoundingClientRect）に吹き出しを寄せ、強調枠を出す', () => {
    const { container } = render(<Targets />);
    rect(container.querySelector('#tour-a') as HTMLElement, { top: 20, left: 30, width: 50, height: 10 });
    render(<Tour steps={steps} open />);
    const bubble = screen.getByRole('dialog');
    expect(bubble).toHaveStyle({ left: '30px', top: '30px' });
    expect(bubble).toHaveAttribute('data-placement', 'bottom');
    const mark = document.querySelector('.rgu-tour__mark') as HTMLElement;
    expect(mark).toHaveStyle({ top: '20px', left: '30px', width: '50px', height: '10px' });
    expect(document.querySelector('.rgu-tour')).toHaveAttribute('data-targeted');
  });

  it('placement=top は対象の上端に合わせる', () => {
    const { container } = render(<Targets />);
    rect(container.querySelector('#tour-b') as HTMLElement, { top: 100, left: 5, width: 40, height: 20 });
    render(<Tour steps={steps} open defaultStep={1} />);
    expect(screen.getByRole('dialog')).toHaveStyle({ left: '5px', top: '100px' });
    expect(screen.getByRole('dialog')).toHaveAttribute('data-placement', 'top');
  });

  it('対象が見つからないときは強調枠なしで中央表示になる', () => {
    render(<Tour steps={steps} open defaultStep={2} />);
    expect(document.querySelector('.rgu-tour__mark')).toBeNull();
    expect(document.querySelector('.rgu-tour')).not.toHaveAttribute('data-targeted');
    expect(screen.getByText('三つめの説明')).toBeInTheDocument();
  });

  it('非制御: 次へ・前へで段階を移り、onStepChange が呼ばれる', () => {
    const onStepChange = vi.fn();
    render(
      <>
        <Targets />
        <Tour steps={steps} open onStepChange={onStepChange} />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(screen.getByText('二つめの説明')).toBeInTheDocument();
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: '前へ' }));
    expect(screen.getByText('一つめの説明')).toBeInTheDocument();
    expect(onStepChange).toHaveBeenLastCalledWith(0);
  });

  it('制御: step が持ち主で、移動は通知だけ', () => {
    const onStepChange = vi.fn();
    const { rerender } = render(<Tour steps={steps} open step={0} onStepChange={onStepChange} />);
    fireEvent.click(screen.getByRole('button', { name: '次へ' }));
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(screen.getByText('一つめの説明')).toBeInTheDocument();
    rerender(<Tour steps={steps} open step={1} onStepChange={onStepChange} />);
    expect(screen.getByText('二つめの説明')).toBeInTheDocument();
  });

  it('最後の段階は「完了」になり、onFinish と onClose が呼ばれる', () => {
    const onFinish = vi.fn();
    const onClose = vi.fn();
    render(<Tour steps={steps} open defaultStep={2} onFinish={onFinish} onClose={onClose} />);
    expect(screen.queryByRole('button', { name: '次へ' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '完了' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('閉じるボタンと Esc で onClose', () => {
    const onClose = vi.fn();
    render(<Tour steps={steps} open onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('閉じたとき、開く前にフォーカスのあった要素へ戻す', () => {
    const { rerender } = render(
      <div>
        <button>きっかけ</button>
        <Targets />
        <Tour steps={steps} open={false} />
      </div>,
    );
    const opener = screen.getByRole('button', { name: 'きっかけ' });
    opener.focus();
    rerender(
      <div>
        <button>きっかけ</button>
        <Targets />
        <Tour steps={steps} open />
      </div>,
    );
    expect(screen.getByRole('dialog')).toHaveFocus();
    rerender(
      <div>
        <button>きっかけ</button>
        <Targets />
        <Tour steps={steps} open={false} />
      </div>,
    );
    expect(opener).toHaveFocus();
  });
});
