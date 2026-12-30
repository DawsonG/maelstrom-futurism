import { type HTMLAttributes, type ReactNode, useEffect, useRef, useState } from 'react';
import { css as emotionCss } from '@emotion/react';
import { resolveStyles } from '../utils/composeStyles';
import { constructStyles, omitStyleProps, type BaseStyles } from '../styleSystem';

export type BoxProps = {
  children?: ReactNode;

  /** Makes the box stick to the top of its scroll container once it would
   *  otherwise scroll out of view, gaining a shadow while stuck. */
  sticky?: boolean;

  /** Offset from the top of the scroll container while stuck, and the
   *  distance from the top used to detect when the box becomes stuck.
   *  Any CSS length, such as '1rem' or 'var(--mf-navbar-height)'.
   *  Defaults to '0px'. Only used when `sticky` is set. */
  stickyOffset?: string;
} & BaseStyles &
  HTMLAttributes<HTMLDivElement>;

/** Raised by the offset, the sentinel leaves the scroll container's top edge
 *  just as the box reaches `stickyOffset`, so the offset can be any CSS length
 *  rather than the px or % that `rootMargin` accepts. */
const sentinelStyle = (offset: string) => emotionCss`
  position: relative;
  top: calc(-1 * (${offset}));
  height: 1px;
  margin-bottom: -1px;
`;

const SCROLLS = /auto|scroll|overlay|hidden/;

/** The ancestor that a sticky element sticks within, or null for the viewport. */
const findScrollContainer = (element: HTMLElement): HTMLElement | null => {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent === document.body || parent === document.documentElement) return null;
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (SCROLLS.test(overflowX) || SCROLLS.test(overflowY)) return parent;
  }
  return null;
};

const Box = (props: BoxProps): ReactNode => {
  const resolved = constructStyles(props);
  const { styles, children, sticky, stickyOffset = '0px', ...rest } = omitStyleProps(props);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sticky || !sentinel || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(([entry]) => setIsStuck(!entry.isIntersecting), {
      root: findScrollContainer(sentinel),
      threshold: 0,
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sticky]);

  const boxBase = emotionCss`
    width: ${resolved.width || '100%'};
    ${resolved.height && `height: ${resolved.height};`}
    ${resolved.padding && `padding: ${resolved.padding};`}
    ${resolved.margin && `margin: ${resolved.margin};`}
    ${resolved.background && `background: ${resolved.background};`}
    ${resolved.border && `border: ${resolved.border};`}
    border-radius: var(--mf-radius-card);
    ${
      sticky &&
      emotionCss`
        position: sticky;
        top: ${stickyOffset};
        transition: box-shadow var(--mf-dur-fast) var(--mf-ease);
        ${isStuck && 'box-shadow: var(--mf-shadow-stuck);'}
      `
    }
  `;

  const resolvedStyles = resolveStyles(boxBase, styles, rest.style);

  return (
    <>
      {sticky && <div ref={sentinelRef} css={sentinelStyle(stickyOffset)} />}
      <div css={resolvedStyles.css} {...rest} style={resolvedStyles.style} data-stuck={sticky ? isStuck : undefined}>
        {children}
      </div>
    </>
  );
};

export default Box;
