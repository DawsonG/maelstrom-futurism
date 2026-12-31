import { type HTMLAttributes, type ReactNode, useEffect, useRef, useState } from 'react';

export type CountUpProps = {
  /** The number to count up (or down) to. Changing it later animates from
   *  the number currently shown. With reduced motion, it's shown without
   *  counting. */
  value: number;

  /** Animation duration in ms. Defaults to 1500. */
  duration?: number;

  /** The number counting starts from. Defaults to 0. */
  start?: number;

  /** Formats the displayed number at each animation frame. Defaults to
   *  `Math.round` + `toLocaleString()` for thousands separators. */
  formatter?: (n: number) => string;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

const defaultFormatter = (n: number) => Math.round(n).toLocaleString();

const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const CountUp = ({
  value,
  duration = 1500,
  start = 0,
  formatter = defaultFormatter,
  ...rest
}: CountUpProps): ReactNode => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [display, setDisplay] = useState(start);
  const displayRef = useRef(start);

  useEffect(() => {
    if (!spanRef.current) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHasEntered(true);
        observer.disconnect();
      },
      { threshold: 0 },
    );

    observer.observe(spanRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) {
      displayRef.current = value;
      setDisplay(value);
      return undefined;
    }
    if (!hasEntered) return undefined;

    const from = displayRef.current;
    let startTime: number | undefined;
    let frameId: number;

    const tick = (now: number) => {
      startTime ??= now;
      const progress = duration > 0 ? Math.min((now - startTime) / duration, 1) : 1;
      displayRef.current = from + (value - from) * easeOutQuad(progress);
      setDisplay(displayRef.current);

      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [hasEntered, value, duration]);

  return (
    <span ref={spanRef} {...rest}>
      {formatter(display)}
    </span>
  );
};

export default CountUp;
