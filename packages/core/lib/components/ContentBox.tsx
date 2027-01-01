import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { css as emotionCss } from '@emotion/react';

import Box, { type BoxProps } from './Box';
import { constructStyles, omitStyleProps } from '../styleSystem';
import { composeStyles, resolveStyles } from '../utils/composeStyles';

type Variant = 'alert' | 'info' | 'error' | 'warning' | 'normal' | 'success';

export type ContentBoxProps = BoxProps & {
  variant?: Variant;

  /** Clamps children to this many lines with a "Show more" toggle beneath.
   *  The toggle only renders when the content actually overflows the clamp. */
  clampLines?: number;
};

const clampContentStyle = (lines: number) => emotionCss`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: ${lines};
  overflow: hidden;
`;

const toggleButtonStyle = emotionCss`
  display: inline-block;
  margin-top: 0.25rem;
  padding: 0;
  border: none;
  background: none;
  color: var(--mf-link);
  font-size: 0.9em;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const getColors = (bg?: string, border?: string, variant?: Variant) => {
  if (bg || border) {
    return emotionCss`
      background-color: ${bg || 'var(--mf-content)'};
      border: ${border || 'var(--mf-border-width-thin) solid var(--mf-border)'};
    `;
  }

  switch (variant) {
    case 'alert':
    case 'error':
      return emotionCss`
        background-color: color-mix(in srgb, var(--mf-alert) 40%, transparent);
        border: solid 1px var(--mf-alert);
      `;
    case 'warning':
      return emotionCss`
        background-color: color-mix(in srgb, var(--mf-warning) 40%, transparent);
        border: solid 1px var(--mf-warning);
      `;
    case 'info':
      return emotionCss`
        background-color: color-mix(in srgb, var(--mf-info) 40%, transparent);
        border: solid 1px var(--mf-info);
      `;
    case 'success':
      return emotionCss`
        background-color: color-mix(in srgb, var(--mf-success) 40%, transparent);
        border: solid 1px var(--mf-success);
      `;
    default:
      return emotionCss`
        background-color: ${bg || 'var(--mf-content)'};
        border: ${border || 'var(--mf-border-width-thin) solid var(--mf-content)'};
      `;
  }
};

const ContentBox = (props: ContentBoxProps): ReactNode => {
  const { background, border, width, height, padding = '0.75rem', margin = '0 0 0.25rem' } = constructStyles(props);
  const { children, variant, clampLines, styles, style, ...rest } = omitStyleProps(props);

  // Variant colors, then layout (layout wins on conflicts).
  const base = composeStyles(
    getColors(background, border, variant),
    emotionCss`
      padding: ${padding};
      margin: ${margin};
    `,
  );
  const resolvedStyles = resolveStyles(base, styles, style);

  const contentId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  // Overflow can only be measured while clamped, so expanded content keeps its "Show less" toggle.
  const measure = () => {
    const element = contentRef.current;
    if (!clampLines || isExpanded || !element) return;
    setIsOverflowing(element.scrollHeight > element.clientHeight);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: new children can change whether the content overflows.
  useLayoutEffect(measure, [clampLines, isExpanded, children]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `measure` reads only these and the ref.
  useEffect(() => {
    const element = contentRef.current;
    if (!clampLines || isExpanded || !element || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [clampLines, isExpanded]);

  const content = clampLines ? (
    <>
      <div id={contentId} ref={contentRef} css={!isExpanded ? clampContentStyle(clampLines) : undefined}>
        {children}
      </div>
      {isOverflowing && (
        <button
          type="button"
          css={toggleButtonStyle}
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setIsExpanded(prev => !prev)}
        >
          {isExpanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </>
  ) : (
    children
  );

  return (
    <Box {...rest} width={width} height={height} styles={resolvedStyles.css} style={resolvedStyles.style}>
      {content}
    </Box>
  );
};

export default ContentBox;
