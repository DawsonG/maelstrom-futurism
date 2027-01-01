import {
  type ImgHTMLAttributes,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import ReactDOM from 'react-dom';
import { css as emotionCss, keyframes } from '@emotion/react';
import { EASE_FUNCTION } from '../motion';
import { resolveStyles, type StyleOverride } from '../utils/composeStyles';

export type ZoomableImageProps = {
  /** The zoomed image also uses `srcSet`, choosing from it for its own size
   *  rather than by the thumbnail's `sizes`. */
  srcSet?: string;

  /** Style override applied to the inline (non-zoomed) <img>. */
  styles?: StyleOverride;
  className?: string;
  /** Called before the image zooms, also when Enter or Space zooms it. Call `event.preventDefault()` to keep it from zooming. */
  onClick?: MouseEventHandler<HTMLImageElement>;
  /** Called before Enter or Space zooms the image. Call `event.preventDefault()` to keep the key from zooming it. */
  onKeyDown?: KeyboardEventHandler<HTMLImageElement>;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, 'onClick' | 'onKeyDown'>;

const thumbnailStyle = emotionCss`
  cursor: zoom-in;

  &:focus-visible {
    outline: var(--mf-border-width-thin) solid var(--mf-focus);
    outline-offset: 2px;
  }
`;

const overlayFadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const overlay = emotionCss`
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: color-mix(in srgb, var(--mf-background) 92%, transparent);
  cursor: zoom-out;
  animation: ${overlayFadeIn} var(--mf-dur-fast) ${EASE_FUNCTION};
`;

const fullImageEnter = keyframes`
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
`;

/** The zoomed image's largest width, which is what it picks its `srcSet` candidate for. */
const FULL_IMAGE_SIZES = '90vw';

const fullImageStyle = emotionCss`
  max-width: ${FULL_IMAGE_SIZES};
  max-height: 90vh;
  cursor: zoom-out;
  animation: ${fullImageEnter} var(--mf-dur-normal) ${EASE_FUNCTION};
`;

const closeButtonStyle = emotionCss`
  position: fixed;
  top: var(--mf-space-4);
  right: var(--mf-space-4);
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1;
  background-color: transparent;
  color: var(--mf-text);
  opacity: 0.6;
  cursor: pointer;
  border: none;

  &:hover {
    opacity: 1;
  }
`;

export const ZoomableImage = ({
  styles,
  className,
  alt,
  onClick,
  onKeyDown,
  ...rest
}: ZoomableImageProps): ReactNode => {
  const [isOpen, setIsOpen] = useState(false);

  const overlayRef = useRef<HTMLDialogElement>(null);
  const thumbnailRef = useRef<HTMLImageElement>(null);

  // A modal dialog sits in the browser's top layer, so the zoomed image also
  // covers an open `Modal`.
  useLayoutEffect(() => {
    if (!isOpen) return undefined;

    const dialog = overlayRef.current;
    const thumbnail = thumbnailRef.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      thumbnail?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const resolvedStyles = resolveStyles(thumbnailStyle, styles, rest.style);

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: a wrapping <button> would change the markup consumers style and lay out. */}
      <img
        ref={thumbnailRef}
        css={resolvedStyles.css}
        className={className}
        alt={alt}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: see the comment above <img>.
        role="button"
        tabIndex={0}
        aria-label={alt ? undefined : 'Zoom image'}
        onClick={event => {
          onClick?.(event);
          if (!event.defaultPrevented) setIsOpen(true);
        }}
        onKeyDown={event => {
          onKeyDown?.(event);
          if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return;
          event.preventDefault();
          event.currentTarget.click();
        }}
        {...rest}
        style={resolvedStyles.style}
      />

      {isOpen &&
        ReactDOM.createPortal(
          // biome-ignore lint/a11y/useKeyWithClickEvents: a click anywhere closes the zoom, and Escape does the same from the keyboard.
          <dialog
            ref={overlayRef}
            css={overlay}
            aria-label={alt || 'Zoomed image'}
            onClick={() => setIsOpen(false)}
            onCancel={() => setIsOpen(false)}
          >
            <button type="button" css={closeButtonStyle} aria-label="Close" onClick={() => setIsOpen(false)}>
              <span aria-hidden="true">&times;</span>
            </button>
            <img
              css={fullImageStyle}
              src={rest.src}
              srcSet={rest.srcSet}
              sizes={rest.srcSet ? FULL_IMAGE_SIZES : undefined}
              crossOrigin={rest.crossOrigin}
              referrerPolicy={rest.referrerPolicy}
              alt={alt}
            />
          </dialog>,
          document.body,
        )}
    </>
  );
};

export default ZoomableImage;
