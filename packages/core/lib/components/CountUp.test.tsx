import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import CountUp from './CountUp';

let intersect: () => void;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        intersect = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('CountUp waits for visibility, then follows later value changes from the shown number', () => {
  const { container, rerender } = render(<CountUp value={10} duration={100} />);
  expect(container.textContent).toBe('0');

  act(() => intersect());
  act(() => vi.advanceTimersByTime(200));
  expect(container.textContent).toBe('10');

  rerender(<CountUp value={50} duration={100} />);
  act(() => vi.advanceTimersByTime(20));
  expect(Number(container.textContent)).toBeGreaterThanOrEqual(10);
  expect(Number(container.textContent)).toBeLessThan(50);

  act(() => vi.advanceTimersByTime(200));
  expect(container.textContent).toBe('50');
});

test('CountUp counts on mount where IntersectionObserver is missing', () => {
  vi.stubGlobal('IntersectionObserver', undefined);
  const { container } = render(<CountUp value={10} duration={100} />);

  act(() => vi.advanceTimersByTime(200));
  expect(container.textContent).toBe('10');
});

test('CountUp shows the value without counting when reduced motion is preferred', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }));
  const { container, rerender } = render(<CountUp value={10} duration={100} />);
  expect(container.textContent).toBe('10');

  rerender(<CountUp value={50} duration={100} />);
  expect(container.textContent).toBe('50');
});
