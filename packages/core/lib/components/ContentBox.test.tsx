import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import ContentBox from './ContentBox';

// jsdom has no layout, so the content "overflows" while this is above its clientHeight of 0.
let contentHeight = 100;
let resize: () => void;

beforeEach(() => {
  contentHeight = 100;
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => contentHeight);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const toggle = () => screen.getByRole('button');

test('clampLines toggle reports its state and controls the content', () => {
  render(<ContentBox clampLines={2}>Long text</ContentBox>);

  expect(toggle().textContent).toBe('Show more');
  expect(toggle().getAttribute('aria-expanded')).toBe('false');
  expect(document.getElementById(toggle().getAttribute('aria-controls') ?? '')?.textContent).toBe('Long text');

  fireEvent.click(toggle());
  expect(toggle().textContent).toBe('Show less');
  expect(toggle().getAttribute('aria-expanded')).toBe('true');
});

test('clampLines keeps "Show less" when children change while expanded', () => {
  const { rerender } = render(<ContentBox clampLines={2}>Long text</ContentBox>);
  fireEvent.click(toggle());

  contentHeight = 0;
  rerender(<ContentBox clampLines={2}>Longer text</ContentBox>);
  expect(toggle().textContent).toBe('Show less');

  fireEvent.click(toggle());
  expect(screen.queryByRole('button')).toBeNull();
});

test('clampLines re-measures when the content is resized', () => {
  contentHeight = 0;
  render(<ContentBox clampLines={2}>Text</ContentBox>);
  expect(screen.queryByRole('button')).toBeNull();

  contentHeight = 100;
  act(() => resize());
  expect(toggle().textContent).toBe('Show more');
});

test('ContentBox border fallbacks include a style, so they render', () => {
  const rules = () => [...document.querySelectorAll('style')].map(style => style.textContent).join('');
  render(
    <>
      <ContentBox>Default</ContentBox>
      <ContentBox bg="red">Custom background</ContentBox>
    </>,
  );
  expect(rules()).toContain('border:var(--mf-border-width-thin) solid var(--mf-content)');
  expect(rules()).toContain('border:var(--mf-border-width-thin) solid var(--mf-border)');
});
