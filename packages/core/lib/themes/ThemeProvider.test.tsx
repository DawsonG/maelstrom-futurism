import { act, fireEvent, render, screen } from '@testing-library/react';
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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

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

const Toggle = () => {
  const { colorScheme, toggle } = useThemeToggle();
  return (
    <button type="button" onClick={toggle}>
      {colorScheme}
    </button>
  );
};

const scheme = () => screen.getByRole('button').textContent;

test('works where storage throws, keeping the choice for the page', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  });
  render(
    <ThemeProvider theme={light} darkTheme={dark}>
      <Toggle />
    </ThemeProvider>,
  );
  expect(scheme()).toBe('light');
  fireEvent.click(screen.getByRole('button'));
  expect(scheme()).toBe('dark');
});

test('works without matchMedia', () => {
  vi.stubGlobal('matchMedia', undefined);
  render(
    <ThemeProvider theme={light} darkTheme={dark}>
      <Toggle />
    </ThemeProvider>,
  );
  expect(scheme()).toBe('light');
});

test('a saved choice wins on load, and a later colorScheme change wins over it', () => {
  localStorage.setItem('mf-color-scheme', 'light');
  const { rerender } = render(
    <ThemeProvider theme={light} darkTheme={dark} colorScheme="dark">
      <Toggle />
    </ThemeProvider>,
  );
  expect(scheme()).toBe('light');

  rerender(
    <ThemeProvider theme={light} darkTheme={dark} colorScheme="light">
      <Toggle />
    </ThemeProvider>,
  );
  rerender(
    <ThemeProvider theme={light} darkTheme={dark} colorScheme="dark">
      <Toggle />
    </ThemeProvider>,
  );
  expect(scheme()).toBe('dark');
  expect(localStorage.getItem('mf-color-scheme')).toBeNull();
});

test('follows a choice made in another tab', () => {
  render(
    <ThemeProvider theme={light} darkTheme={dark}>
      <Toggle />
    </ThemeProvider>,
  );
  localStorage.setItem('mf-color-scheme', 'dark');
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: 'mf-color-scheme', newValue: 'dark' }));
  });
  expect(scheme()).toBe('dark');
});

const seen: unknown[] = [];
const Spy = () => {
  seen.push(useThemeToggle());
  return null;
};

test('keeps the toggle context and global styles between renders with the same props', () => {
  seen.length = 0;
  const tree = (label: string) => (
    <ThemeProvider theme={light} darkTheme={dark}>
      <Spy />
      {label}
    </ThemeProvider>
  );
  const { rerender } = render(tree('a'));
  const styleCount = document.querySelectorAll('style').length;
  rerender(tree('b'));
  expect(seen[seen.length - 1]).toBe(seen[0]);
  expect(document.querySelectorAll('style').length).toBe(styleCount);
});

test('writes only custom colours that are safe in CSS', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const theme = createTheme('nordLight', {
    customColors: {
      brand: '#ff0066',
      'bad name': 'red',
      escape: 'red; } body { display: none',
      tag: 'red</style><script>',
    },
  });
  render(<ThemeProvider theme={theme}>App</ThemeProvider>);
  const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('');

  expect(css).toContain('--mf-color-brand:#ff0066');
  expect(css).not.toContain('bad name');
  expect(css).not.toContain('display:none');
  expect(css).not.toContain('<script>');
  expect(warn).toHaveBeenCalledTimes(3);
});
