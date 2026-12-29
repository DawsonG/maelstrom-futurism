let locks = 0;
let previousOverflow = '';

/** Stops the page behind a modal from scrolling. Returns a function that
 *  releases the lock; the page scrolls again once every lock is released. */
export const lockScroll = (): (() => void) => {
  if (locks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  locks += 1;

  return () => {
    locks -= 1;
    if (locks === 0) document.body.style.overflow = previousOverflow;
  };
};
