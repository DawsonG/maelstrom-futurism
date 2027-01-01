import { afterEach, describe, expect, test, vi } from 'vitest';
import { lockScroll } from './scrollLock';

const setScrollbarWidth = (width: number) => {
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(window.innerWidth - width);
};

afterEach(() => {
  vi.restoreAllMocks();
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
});

describe('lockScroll', () => {
  test('pads the body by the scrollbar width, so the page does not shift', () => {
    setScrollbarWidth(15);
    const unlock = lockScroll();

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('15px');
    unlock();
    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.paddingRight).toBe('');
  });

  test("adds to the body's own padding, and restores it", () => {
    setScrollbarWidth(15);
    document.body.style.paddingRight = '10px';
    const unlock = lockScroll();

    expect(document.body.style.paddingRight).toBe('25px');
    unlock();
    expect(document.body.style.paddingRight).toBe('10px');
  });

  test('keeps the padding until the last lock is released', () => {
    setScrollbarWidth(15);
    const unlockFirst = lockScroll();
    const unlockSecond = lockScroll();

    expect(document.body.style.paddingRight).toBe('15px');
    unlockFirst();
    expect(document.body.style.paddingRight).toBe('15px');
    unlockSecond();
    expect(document.body.style.paddingRight).toBe('');
  });

  test('leaves the padding alone when the page has no scrollbar', () => {
    setScrollbarWidth(0);
    lockScroll()();

    expect(document.body.style.paddingRight).toBe('');
  });

  test('leaves the padding alone when the page reserves a stable scrollbar gutter', () => {
    setScrollbarWidth(15);
    document.documentElement.style.setProperty('scrollbar-gutter', 'stable');
    const unlock = lockScroll();

    expect(document.body.style.paddingRight).toBe('');
    unlock();
  });
});
