import { StrictMode, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, test, vi } from 'vitest';
import { Modal, type ModalProps, useModal } from '.';

const CounterPage = () => {
  const [toggle, RenderModal] = useModal();
  const [count, setCount] = useState(0);
  return (
    <>
      <button type="button" onClick={toggle}>
        toggle
      </button>
      <button type="button" onClick={() => setCount(count + 1)}>
        bump
      </button>
      <RenderModal title="Edit">
        <input aria-label="Name" />
        <span>count {count}</span>
      </RenderModal>
    </>
  );
};

const ScrollPage = ({ a, b }: { a: boolean; b: boolean }) => (
  <>
    <button type="button">opener</button>
    <Modal title="A" isShowing={a} hide={() => {}} />
    <Modal title="B" isShowing={b} hide={() => {}} />
  </>
);

describe('useModal', () => {
  test('keeps modal contents mounted when the parent re-renders', () => {
    render(<CounterPage />);
    expect(screen.queryByLabelText('Name')).toBeNull();

    fireEvent.click(screen.getByText('toggle'));
    const input = screen.getByLabelText<HTMLInputElement>('Name');
    input.value = 'typed';

    fireEvent.click(screen.getByText('bump'));
    expect(screen.getByText('count 1')).toBeTruthy();
    expect(screen.getByLabelText('Name')).toBe(input);
    expect(input.value).toBe('typed');

    fireEvent.click(screen.getByLabelText('Close'));
    expect(screen.queryByLabelText('Name')).toBeNull();
  });

  test('stays closed when two close paths fire before it re-renders', () => {
    render(<CounterPage />);
    fireEvent.click(screen.getByText('toggle'));
    const close = screen.getByLabelText('Close');
    act(() => {
      close.click();
      close.click();
    });
    expect(screen.queryByLabelText('Name')).toBeNull();
  });
});

describe('Modal', () => {
  test('opens as a modal dialog named by its title', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    render(
      <Modal title="Delete novel" isShowing hide={() => {}}>
        body
      </Modal>,
    );
    expect(showModal).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog', { name: 'Delete novel' })).toBeTruthy();
  });

  test('accepts an explicit accessible name when it has no title', () => {
    render(<Modal aria-label="Preview" isShowing hide={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Preview' })).toBeTruthy();
  });

  test('asks to hide on Escape without closing itself', () => {
    const hide = vi.fn();
    render(<Modal title="T" isShowing hide={hide} />);
    const dialog = screen.getByRole('dialog');

    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      dialog.dispatchEvent(cancel);
    });
    expect(hide).toHaveBeenCalledOnce();
    expect(cancel.defaultPrevented).toBe(true);
  });

  test('hides on a backdrop press but not on a press inside, or a drag that ends outside', () => {
    const hide = vi.fn();
    render(
      <Modal title="T" isShowing hide={hide}>
        body
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');

    fireEvent.mouseDown(screen.getByText('body'));
    fireEvent.click(screen.getByText('body'));
    expect(hide).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByText('body'));
    fireEvent.click(dialog);
    expect(hide).not.toHaveBeenCalled();

    fireEvent.mouseDown(dialog);
    fireEvent.click(dialog);
    expect(hide).toHaveBeenCalledOnce();
  });

  test('locks page scroll until the last modal closes, then returns focus', () => {
    document.body.style.overflow = 'scroll';
    const { rerender } = render(<ScrollPage a={false} b={false} />);
    screen.getByText('opener').focus();

    rerender(<ScrollPage a b />);
    expect(document.body.style.overflow).toBe('hidden');
    screen.getAllByLabelText('Close')[0].focus();
    rerender(<ScrollPage a={false} b />);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<ScrollPage a={false} b={false} />);
    expect(document.body.style.overflow).toBe('scroll');
    expect(document.activeElement).toBe(screen.getByText('opener'));
    document.body.style.overflow = '';
  });

  test('keeps focus on an autoFocus child, including under StrictMode', () => {
    render(
      <StrictMode>
        <Modal title="T" isShowing hide={() => {}}>
          {/* biome-ignore lint/a11y/noAutofocus: this tests autoFocus support. */}
          <input aria-label="Name" autoFocus />
        </Modal>
      </StrictMode>,
    );
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
  });

  test('is displayed before it opens, so the browser lets an autoFocus child take focus', () => {
    let display = '';
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function (
      this: HTMLElement,
    ) {
      display = getComputedStyle(this).display;
    });
    render(<Modal title="T" isShowing hide={() => {}} />);
    showModal.mockRestore();
    expect(display).toBe('flex');
  });

  test('scrolls the dialog rather than the panel, so the panel never clips its content', () => {
    render(
      <Modal title="T" isShowing hide={() => {}} className="panel" styles={{ color: 'red' }}>
        body
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    const panel = screen.getByText('body').closest('.panel') as HTMLElement;

    expect(panel.parentElement).toBe(dialog);
    expect(panel.style.color).toBe('red');
    expect(getComputedStyle(dialog).overflowY).toBe('auto');
    // jsdom reports properties that aren't set as '' rather than their initial value.
    expect(['', 'visible']).toContain(getComputedStyle(panel).overflowY);
    expect(['', 'none']).toContain(getComputedStyle(panel).maxHeight);
  });

  test('renders the footer slot', () => {
    render(<Modal title="T" footer={<button type="button">Save</button>} isShowing hide={() => {}} />);
    expect(screen.getByText('Save').closest('footer')).toBeTruthy();
  });

  test.each([
    { size: 'xs', width: '360px' },
    { size: 'sm', width: '500px' },
    { size: 'md', width: '760px' },
    { size: 'lg', width: '900px' },
    { size: 'xl', width: '1100px' },
  ] as const)('size="$size" makes the panel $width wide', ({ size, width }) => {
    render(<Modal title="T" size={size} isShowing hide={() => {}} />);
    const panel = screen.getByRole('dialog').firstElementChild as HTMLElement;

    expect(getComputedStyle(panel).width).toBe(width);
  });

  test('isShowing is a boolean, so a function (always truthy) is a type error', () => {
    expectTypeOf<ModalProps['isShowing']>().toEqualTypeOf<boolean | undefined>();
  });
});
