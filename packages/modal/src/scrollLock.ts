let locks = 0;
let previousOverflow = '';
let previousPaddingRight = '';

/** Stops the page behind a modal from scrolling, padding the body by the width
 *  of the scrollbar it hides so the page doesn't shift. Returns a function that
 *  releases the lock; the page scrolls again once every lock is released. */
export const lockScroll = (): (() => void) => {
  const { body, documentElement } = document;
  if (locks === 0) {
    previousOverflow = body.style.overflow;
    previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    const gutterIsReserved = getComputedStyle(documentElement).getPropertyValue('scrollbar-gutter').includes('stable');
    if (scrollbarWidth > 0 && !gutterIsReserved) {
      const padding = Number.parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${padding + scrollbarWidth}px`;
    }
    body.style.overflow = 'hidden';
  }
  locks += 1;

  return () => {
    locks -= 1;
    if (locks === 0) {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    }
  };
};
