import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider, createTheme, useThemeToggle } from '.';

let prefersDark = false;
let notify: () => void = () => {};

beforeEach(() => {
  localStorage.clear();
  prefersDark = false;
  const listeners = new Set<(e: { matches: boolean }) => void>();
  notify = () => {
    for (const listener of listeners) listener({ matches: prefersDark });
  };
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return prefersDark;
    },
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.delete(fn),
  }));
});

afterEach(() => vi.unstubAllGlobals());

const Scheme = () => <span data-testid="scheme">{useThemeToggle().colorScheme}</span>;
const light = createTheme('nordLight', { fonts: { sans: 'Comic Sans MS' } });
const dark = createTheme('nordDark');

test('follows OS theme changes while mounted', () => {
  render(
    <ThemeProvider theme={light} darkTheme={dark}>
      <Scheme />
    </ThemeProvider>,
  );
  expect(screen.getByTestId('scheme').textContent).toBe('light');

  prefersDark = true;
  act(() => notify());
  expect(screen.getByTestId('scheme').textContent).toBe('dark');
});

test('body text uses the themed sans font', () => {
  render(
    <ThemeProvider theme={light}>
      <p>text</p>
    </ThemeProvider>,
  );
  const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('');
  expect(css).toMatch(/body\s*{[^}]*font-family:\s*var\(--mf-font-sans\)/);
});
