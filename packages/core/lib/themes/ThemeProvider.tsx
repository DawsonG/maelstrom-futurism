import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Global, css } from '@emotion/react';

import type Theme from './theme';
import { createTheme } from './createTheme';
import { EASE_FUNCTION } from '../motion';

const ThemeContext = createContext(createTheme('nordLight'));
export const useTheme = () => useContext(ThemeContext);

const THEME_TOGGLE_STORAGE_KEY = 'mf-color-scheme';

type Scheme = 'dark' | 'light';

interface ThemeToggleContextValue {
  colorScheme: Scheme;
  toggle: () => void;
  hasDarkTheme: boolean;
}

const ThemeToggleContext = createContext<ThemeToggleContextValue | undefined>(undefined);

/** Returns the active color scheme and a function to flip it. The choice is
 *  persisted to localStorage, shared with other tabs, and read back on mount,
 *  overriding `prefers-color-scheme` and the provider's initial `colorScheme`.
 *  Requires a `darkTheme` to be passed to the enclosing `ThemeProvider` —
 *  throws otherwise. */
export const useThemeToggle = (): ThemeToggleContextValue => {
  const context = useContext(ThemeToggleContext);
  if (!context) {
    throw new Error('useThemeToggle must be used within a ThemeProvider');
  }
  if (!context.hasDarkTheme) {
    throw new Error('useThemeToggle requires a `darkTheme` to be passed to ThemeProvider');
  }
  return context;
};

// Storage can be missing (SSR) or throw on access (sandboxed iframes, blocked
// cookies), so the choice then lasts only as long as the page.
const readStoredScheme = (): Scheme | null => {
  try {
    const stored = window.localStorage.getItem(THEME_TOGGLE_STORAGE_KEY);
    return stored === 'dark' || stored === 'light' ? stored : null;
  } catch {
    return null;
  }
};

const writeStoredScheme = (scheme: Scheme | null): void => {
  try {
    if (scheme) window.localStorage.setItem(THEME_TOGGLE_STORAGE_KEY, scheme);
    else window.localStorage.removeItem(THEME_TOGGLE_STORAGE_KEY);
  } catch {
    // Not persisted; the in-memory choice still applies.
  }
};

const darkSchemeQuery = (): MediaQueryList | null =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

interface ThemeProviderProps {
  theme: Theme;
  darkTheme?: Theme;
  /** 'auto' follows `prefers-color-scheme`. A choice saved by `useThemeToggle`
   *  wins on load; changing this prop while mounted applies it and clears
   *  that saved choice. */
  colorScheme?: 'light' | 'dark' | 'auto';
  children: ReactNode;
}

const CUSTOM_COLOR_NAME = /^[A-Za-z0-9_-]+$/;
// Characters that could end the declaration or the rule, or the <style> tag when rendered on a server.
const UNSAFE_CSS_VALUE = /[;{}<>\\]/;

/** `--mf-color-*` declarations for the theme's custom colours, leaving out any that can't be written safely. */
const customColorDeclarations = (customColors: Record<string, string>): string =>
  Object.entries(customColors)
    .filter(([name, value]) => {
      const isSafe = CUSTOM_COLOR_NAME.test(name) && !!value.trim() && !UNSAFE_CSS_VALUE.test(value);
      if (!isSafe)
        console.warn(`ThemeProvider: skipped custom colour ${JSON.stringify(name)}: ${JSON.stringify(value)}`);
      return isSafe;
    })
    .map(([name, value]) => `--mf-color-${name}: ${value};`)
    .join('\n            ');

const buildGlobalStyles = (themeValue: Theme) => css`
        :root {
            /* Semantic colors */
            --mf-background:    ${themeValue.color('background')};
            --mf-content:       ${themeValue.color('content')};
            --mf-border:        ${themeValue.color('border')};
            --mf-border-muted:  ${themeValue.color('borderMuted')};
            --mf-border-accent: ${themeValue.color('borderAccent')};
            --mf-text:          ${themeValue.color('textColor')};
            --mf-text-muted:    color-mix(in srgb, ${themeValue.color('textColor')} 50%, transparent);
            --mf-link:          ${themeValue.color('linkColor')};
            --mf-primary:       ${themeValue.color('primary')};
            --mf-secondary:     ${themeValue.color('secondary')};
            --mf-accent:        ${themeValue.color('accent')};
            --mf-focus:         ${themeValue.color('focus')};
            ${customColorDeclarations(themeValue.customColors)}
            --mf-active:        ${themeValue.color('active')};
            --mf-alert:         ${themeValue.color('alert')};
            --mf-warning:       ${themeValue.color('warning')};
            --mf-success:       ${themeValue.color('success')};
            --mf-info:          ${themeValue.color('info')};

            --mf-surface-hover: ${themeValue.color('surfaceHover')};
            --mf-surface-press: ${themeValue.color('surfacePress')};

            /* Raw Nord palette */
            --nord-polar-0: #2e3440;
            --nord-polar-1: #3b4252;
            --nord-polar-2: #434c5e;
            --nord-polar-3: #4c566a;
            --nord-snow-0:  #d8dee9;
            --nord-snow-1:  #e5e9f0;
            --nord-snow-2:  #eceff4;
            --nord-frost-0: #8fbcbb;
            --nord-frost-1: #88c0d0;
            --nord-frost-2: #81a1c1;
            --nord-frost-3: #5e81ac;
            --nord-aurora-red:    #bf616a;
            --nord-aurora-orange: #d08770;
            --nord-aurora-yellow: #ebcb8b;
            --nord-aurora-green:  #a3be8c;
            --nord-aurora-purple: #b48ead;

            /* Type families */
            --mf-font-sans:    ${themeValue.fonts.sans};
            --mf-font-display: ${themeValue.fonts.display};
            --mf-font-mono:    ${themeValue.fonts.mono};

            /* Type scale */
            --mf-size-base:   ${themeValue.sizes.base};
            --mf-size-sm:     ${themeValue.sizes.sm};
            --mf-size-normal: ${themeValue.sizes.normal};
            --mf-size-md:     ${themeValue.sizes.md};
            --mf-size-lg:     ${themeValue.sizes.lg};
            --mf-size-xl:     ${themeValue.sizes.xl};
            --mf-size-xxl:    ${themeValue.sizes.xxl};

            /* Spacing scale */
            --mf-space-0: ${themeValue.space[0]}px;
            --mf-space-1: ${themeValue.space[1]}px;
            --mf-space-2: ${themeValue.space[2]}px;
            --mf-space-3: ${themeValue.space[3]}px;
            --mf-space-4: ${themeValue.space[4]}px;
            --mf-space-5: ${themeValue.space[5]}px;
            --mf-space-6: ${themeValue.space[6]}px;
            --mf-space-7: ${themeValue.space[7]}px;
            --mf-space-8: ${themeValue.space[8]}px;

            /* Component dimensions */
            --mf-navbar-height: ${themeValue.navbarHeight};
            --mf-button-xs-padding:   ${themeValue.buttonSizes.xs.padding};
            --mf-button-xs-font-size: ${themeValue.buttonSizes.xs.fontSize};
            --mf-button-sm-padding:   ${themeValue.buttonSizes.sm.padding};
            --mf-button-sm-font-size: ${themeValue.buttonSizes.sm.fontSize};
            --mf-button-md-padding:   ${themeValue.buttonSizes.md.padding};
            --mf-button-md-font-size: ${themeValue.buttonSizes.md.fontSize};
            --mf-button-lg-padding:   ${themeValue.buttonSizes.lg.padding};
            --mf-button-lg-font-size: ${themeValue.buttonSizes.lg.fontSize};
            --mf-button-xl-padding:   ${themeValue.buttonSizes.xl.padding};
            --mf-button-xl-font-size: ${themeValue.buttonSizes.xl.fontSize};

            /* Border widths */
            --mf-border-width-thin:   ${themeValue.borderWidths.thin};
            --mf-border-width-medium: ${themeValue.borderWidths.medium};
            --mf-border-width-thick:  ${themeValue.borderWidths.thick};

            /* Radii */
            --mf-radius-input:  ${themeValue.inputRadius};
            --mf-radius-button: ${themeValue.buttonRadius};
            --mf-radius-card:   ${themeValue.borderRadius};
            --mf-radius-pill:   ${themeValue.pillRadius};

            /* Elevation */
            --mf-shadow-stuck: 0 4px 12px rgba(0, 0, 0, 0.15);

            /* Z-index scale */
            --mf-z-bottom: ${themeValue.heights.bottom};
            --mf-z-low:    ${themeValue.heights.low};
            --mf-z-sunk:   ${themeValue.heights.sunk};
            --mf-z-normal: ${themeValue.heights.normal};
            --mf-z-raised: ${themeValue.heights.raised};
            --mf-z-high:   ${themeValue.heights.high};
            --mf-z-top:    ${themeValue.heights.top};

            /* Line heights */
            --mf-lh-tight:   ${themeValue.lineHeights.tight};
            --mf-lh-normal:  ${themeValue.lineHeights.normal};
            --mf-lh-relaxed: ${themeValue.lineHeights.relaxed};

            /* Letter spacings */
            --mf-ls-tight:   ${themeValue.letterSpacings.tight};
            --mf-ls-normal:  ${themeValue.letterSpacings.normal};
            --mf-ls-wide:    ${themeValue.letterSpacings.wide};
            --mf-ls-display: ${themeValue.letterSpacings.display};

            /* Motion */
            --mf-ease:       ${EASE_FUNCTION};
            --mf-dur-fast:   ${themeValue.durations.fast};
            --mf-dur-normal: ${themeValue.durations.normal};
            --mf-dur-slow:   ${themeValue.durations.slow};
            --mf-dur-ripple: ${themeValue.durations.ripple};
        }

        @media (prefers-reduced-motion: reduce) {
            :root {
                --mf-dur-fast:   1ms;
                --mf-dur-normal: 1ms;
                --mf-dur-slow:   1ms;
                --mf-dur-ripple: 1ms;
            }
        }

        *:focus-visible {
            outline: 2px solid var(--mf-focus);
            outline-offset: 2px;
        }

        html {
            box-sizing: border-box;
        }
        *, *:before, *:after {
            box-sizing: inherit;
        }

        html, body, #root {
            min-height: 100vh;
        }
        body {
            margin: 0;
            color: ${themeValue.color('textColor')};
            background-color: ${themeValue.color('background')};
            font-family: var(--mf-font-sans);
            font-size: ${themeValue.size('base')};
            font-weight: 400;
            line-height: var(--mf-lh-normal);
        }

        h1, h2, h3, h4, h5, h6 {
            margin: ${themeValue.space[1]}px 0;
            font-family: var(--mf-font-sans);
            font-weight: 500;
            line-height: var(--mf-lh-tight);
            letter-spacing: var(--mf-ls-tight);
        }
        h1 { font-size: ${themeValue.sizes.xxl}; }
        h2 { font-size: ${themeValue.sizes.xl}; }
        h3 { font-size: ${themeValue.sizes.lg}; }
        h4 { font-size: ${themeValue.sizes.md}; }
        h5 { font-size: ${themeValue.sizes.normal}; text-transform: uppercase; letter-spacing: var(--mf-ls-display); }
        h6 { font-size: ${themeValue.sizes.sm}; text-transform: uppercase; letter-spacing: var(--mf-ls-display); }

        p {
            margin: 0 0 16px;
            text-wrap: pretty;
        }

        a {
            color: ${themeValue.color('linkColor')};
            text-decoration: none;
            transition: color var(--mf-dur-fast) ${EASE_FUNCTION};
        }
        a:hover {
            text-decoration: underline;
        }

        code, pre, kbd, samp {
            font-family: var(--mf-font-mono);
            font-size: 0.95em;
        }
        code {
            padding: 1px 6px;
            border-radius: 6px;

            &.language-jsx {
                padding: 0;
            }
        }

        form {
            background-color: inherit; /*without this, the input line cuts through the label*/
        }

        .mf-display, .mf-pixel {
            font-family: var(--mf-font-display);
            font-weight: 400;
            letter-spacing: var(--mf-ls-wide);
            text-transform: uppercase;
        }

        .mf-text-sm {
            font-size: 0.707em;
        }

        .mf-text-muted {
            color: color-mix(in srgb, ${themeValue.color('textColor')} 50%, transparent);
        }
    `;

export const ThemeProvider = ({ theme, darkTheme, colorScheme = 'auto', children }: ThemeProviderProps): ReactNode => {
  const [storedScheme, setStoredScheme] = useState(readStoredScheme);
  const [prefersDark, setPrefersDark] = useState(() => darkSchemeQuery()?.matches ?? false);

  useEffect(() => {
    const query = darkSchemeQuery();
    if (!query) return undefined;

    const handleChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    query.addEventListener('change', handleChange);
    setPrefersDark(query.matches);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_TOGGLE_STORAGE_KEY || event.key === null) setStoredScheme(readStoredScheme());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const [renderedColorScheme, setRenderedColorScheme] = useState(colorScheme);
  if (colorScheme !== renderedColorScheme) {
    setRenderedColorScheme(colorScheme);
    setStoredScheme(null);
  }

  const committedColorScheme = useRef(colorScheme);
  useEffect(() => {
    if (committedColorScheme.current === colorScheme) return;
    committedColorScheme.current = colorScheme;
    writeStoredScheme(null);
  }, [colorScheme]);

  const preferredScheme: Scheme = colorScheme === 'auto' ? (prefersDark ? 'dark' : 'light') : colorScheme;
  const colorSchemeActual: Scheme = darkTheme ? (storedScheme ?? preferredScheme) : 'light';

  const toggle = useCallback(() => {
    const next = colorSchemeActual === 'dark' ? 'light' : 'dark';
    writeStoredScheme(next);
    setStoredScheme(next);
  }, [colorSchemeActual]);

  const themeValue = colorSchemeActual === 'dark' && darkTheme ? darkTheme : theme;
  const globalStyles = useMemo(() => buildGlobalStyles(themeValue), [themeValue]);

  const toggleContextValue = useMemo<ThemeToggleContextValue>(
    () => ({ colorScheme: colorSchemeActual, toggle, hasDarkTheme: !!darkTheme }),
    [colorSchemeActual, toggle, darkTheme],
  );

  return (
    <ThemeToggleContext.Provider value={toggleContextValue}>
      <ThemeContext.Provider value={themeValue}>
        <Global styles={globalStyles} />
        {children}
      </ThemeContext.Provider>
    </ThemeToggleContext.Provider>
  );
};
