import { act, render, screen } from '@testing-library/react';
import { css } from '@emotion/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import Box from './Box';
import ContentBox from './ContentBox';

const styleOf = (text: string) => getComputedStyle(screen.getByText(text));

describe('Box', () => {
  test('applies padding from both the short and long prop', () => {
    render(
      <>
        <Box p="4px">short</Box>
        <Box padding="6px">long</Box>
      </>,
    );
    expect(styleOf('short').padding).toBe('4px');
    expect(styleOf('long').padding).toBe('6px');
  });

  test('keeps style props off the DOM element but passes others through', () => {
    render(
      <Box bg="red" p="1px" m="1px" w="10px" h="10px" border="none" width="10px" title="hi">
        box
      </Box>,
    );
    expect(screen.getByText('box').getAttributeNames().sort()).toEqual(['class', 'title']);
  });
});

describe('ContentBox padding', () => {
  test('defaults, and can be overridden by prop or styles', () => {
    render(
      <>
        <ContentBox>default</ContentBox>
        <ContentBox p="2px">prop</ContentBox>
        <ContentBox styles={css`padding: 3px;`}>styles</ContentBox>
      </>,
    );
    expect(styleOf('default').padding).toBe('0.75rem');
    expect(styleOf('prop').padding).toBe('2px');
    expect(styleOf('styles').padding).toBe('3px');
  });
});

describe('Box sticky', () => {
  let observed: { root: Element | null; callback: (entries: { isIntersecting: boolean }[]) => void }[] = [];

  const stubObserver = () => {
    observed = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void, options: IntersectionObserverInit) {
          if (options.rootMargin !== undefined && !/^(-?\d+(px|%)\s*){1,4}$/.test(options.rootMargin.trim())) {
            throw new SyntaxError(`rootMargin must be specified in pixels or percent: ${options.rootMargin}`);
          }
          observed.push({ root: (options.root as Element | null) ?? null, callback });
        }
        observe() {}
        disconnect() {}
      },
    );
  };

  afterEach(() => vi.unstubAllGlobals());

  test('takes an offset in any CSS length', () => {
    stubObserver();
    render(
      <Box sticky stickyOffset="2rem">
        stuck
      </Box>,
    );
    const sentinel = screen.getByText('stuck').previousElementSibling as HTMLElement;
    expect(getComputedStyle(sentinel).top).toBe('calc(-2rem)');
    expect(styleOf('stuck').top).toBe('2rem');
  });

  test('watches its scroll container rather than the viewport', () => {
    stubObserver();
    render(
      <div data-testid="scroller" style={{ overflowY: 'auto' }}>
        <div>
          <Box sticky>inside</Box>
        </div>
      </div>,
    );
    render(<Box sticky>outside</Box>);
    expect(observed.map(({ root }) => root)).toEqual([screen.getByTestId('scroller'), null]);
  });

  test('marks itself stuck once the sentinel leaves the container', () => {
    stubObserver();
    render(<Box sticky>box</Box>);
    expect(screen.getByText('box').dataset.stuck).toBe('false');
    act(() => observed[0].callback([{ isIntersecting: false }]));
    expect(screen.getByText('box').dataset.stuck).toBe('true');
    expect(styleOf('box').boxShadow).toBe('var(--mf-shadow-stuck)');
  });

  test('still renders where IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<Box sticky>plain</Box>);
    expect(styleOf('plain').position).toBe('sticky');
  });
});
