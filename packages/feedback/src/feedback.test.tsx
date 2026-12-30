import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Alert, type ToastApi, ToastProvider, useToast } from '.';

describe('Alert', () => {
  test('interrupts only for the alert variant', () => {
    render(
      <>
        <Alert variant="alert">Failed</Alert>
        <Alert variant="success">Saved</Alert>
      </>,
    );
    expect(screen.getByRole('alert').textContent).toBe('Failed');
    expect(screen.getByRole('status').textContent).toBe('Saved');
  });

  test('shows a dismiss button only when it can be dismissed', () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Alert>Hi</Alert>);
    expect(screen.queryByLabelText('Dismiss')).toBeNull();

    rerender(<Alert onDismiss={onDismiss}>Hi</Alert>);
    fireEvent.click(screen.getByLabelText('Dismiss'));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

let api: ToastApi;
const Capture = () => {
  api = useToast();
  return null;
};
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const toastOf = (text: string) => screen.getByText(text).closest('[role="presentation"]') as HTMLElement;
const region = () => screen.getByRole('region', { name: 'Notifications' });

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(
      <ToastProvider duration={1000}>
        <Capture />
      </ToastProvider>,
    );
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test('shows messages in a live region that exists beforehand, then removes them', () => {
    expect(region().getAttribute('aria-live')).toBe('polite');
    act(() => {
      api.toast('Saved');
    });
    expect(region().textContent).toBe('Saved');
    wait(999);
    expect(screen.queryByText('Saved')).toBeTruthy();
    wait(1);
    expect(screen.queryByText('Saved')).toBeNull();
  });

  test.each([
    ['hover', () => fireEvent.mouseEnter(toastOf('Saved')), () => fireEvent.mouseLeave(toastOf('Saved'))],
    ['focus', () => screen.getByLabelText('Dismiss').focus(), () => screen.getByLabelText('Dismiss').blur()],
  ])('pauses on %s and resumes with the time that was left', (_, start, stop) => {
    act(() => {
      api.toast('Saved');
    });
    wait(600);
    act(() => {
      start();
    });
    wait(5000);
    expect(screen.queryByText('Saved')).toBeTruthy();
    act(() => {
      stop();
    });
    wait(399);
    expect(screen.queryByText('Saved')).toBeTruthy();
    wait(1);
    expect(screen.queryByText('Saved')).toBeNull();
  });

  test('hovering one toast pauses them all, until it is dismissed', () => {
    act(() => {
      api.toast('One');
      api.toast('Two');
    });
    fireEvent.mouseEnter(toastOf('One'));
    wait(5000);
    expect(screen.queryByText('Two')).toBeTruthy();

    // The browser may not fire a leave event for the removed toast.
    fireEvent.click(screen.getAllByLabelText('Dismiss')[0]);
    expect(screen.queryByText('One')).toBeNull();
    wait(1000);
    expect(screen.queryByText('Two')).toBeNull();
  });

  test('dismissing the focused toast does not leave the others paused', () => {
    act(() => {
      api.toast('One');
      api.toast('Two');
    });
    const [first] = screen.getAllByLabelText('Dismiss');
    act(() => first.focus());
    fireEvent.click(first);
    expect(screen.queryByText('One')).toBeNull();
    wait(1000);
    expect(screen.queryByText('Two')).toBeNull();
  });

  test('can be kept until dismissed by id', () => {
    let id = 0;
    act(() => {
      id = api.toast({ message: 'Uploading', duration: Infinity });
    });
    wait(60_000);
    expect(screen.queryByText('Uploading')).toBeTruthy();
    act(() => api.dismiss(id));
    expect(screen.queryByText('Uploading')).toBeNull();
  });
});

test('useToast explains a missing provider', () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<Capture />)).toThrow('ToastProvider');
  silence.mockRestore();
});
