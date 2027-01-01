import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import Button from './Button';

describe('Button', () => {
  test('forwards its ref and still ripples', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Go</Button>);
    const button = screen.getByRole('button');
    expect(ref.current).toBe(button);

    fireEvent.mouseDown(button);
    expect(button.querySelector('.rippleContainer span')).toBeTruthy();
  });

  test('forwards its ref for the link variant', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} variant="link">
        Go
      </Button>,
    );
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  test('positions the ripple by viewport coordinates, ignoring page scroll', () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole('button');
    const event = new MouseEvent('mousedown', { bubbles: true, clientX: 30, clientY: 20 });
    Object.defineProperties(event, { pageX: { value: 30 }, pageY: { value: 1020 } });
    fireEvent(button, event);

    const ripple = button.querySelector<HTMLElement>('.rippleContainer span');
    expect(ripple?.style.top).toBe('20px');
    expect(ripple?.style.left).toBe('30px');
  });

  test('still ripples and cleans up when the consumer passes its own mouse handlers', () => {
    const onMouseDown = vi.fn();
    const onMouseUp = vi.fn();
    render(
      <Button onMouseDown={onMouseDown} onMouseUp={onMouseUp}>
        Go
      </Button>,
    );
    const button = screen.getByRole('button');

    fireEvent.mouseDown(button);
    fireEvent.mouseUp(button);
    expect(onMouseDown).toHaveBeenCalledOnce();
    expect(onMouseUp).toHaveBeenCalledOnce();
    expect(button.querySelector('.rippleContainer span')).toBeTruthy();
  });

  test('clears its ripples after a press, even one dragged off the button without a mouseup', () => {
    vi.useFakeTimers();
    render(<Button>Go</Button>);
    const button = screen.getByRole('button');

    fireEvent.mouseDown(button);
    fireEvent.mouseLeave(button);
    expect(button.querySelector('.rippleContainer span')).toBeTruthy();

    vi.advanceTimersByTime(1500);
    expect(button.querySelector('.rippleContainer span')).toBeNull();
    vi.useRealTimers();
  });

  test.each([
    { size: undefined, scale: 'md' },
    { size: 'sm', scale: 'sm' },
  ] as const)("the link variant uses the theme's $scale font size", ({ size, scale }) => {
    render(
      <Button variant="link" size={size}>
        Go
      </Button>,
    );
    expect(getComputedStyle(screen.getByRole('button')).fontSize).toBe(`var(--mf-button-${scale}-font-size)`);
  });

  test('type="reset" resets its form', () => {
    const { container } = render(
      <form>
        <input name="title" defaultValue="Draft" />
        <Button type="reset">Reset</Button>
      </form>,
    );
    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Edited' } });

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(input.value).toBe('Draft');
  });

  test('has no outer margin of its own', () => {
    render(<Button>Go</Button>);
    expect(getComputedStyle(screen.getByRole('button')).margin).toBe('0px');
  });
});
