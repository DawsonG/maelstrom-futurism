import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import { css as emotionCss } from '@emotion/react';
import { resolveStyles, type StyleOverride } from '../utils/composeStyles';

export interface CopyButtonTriggerProps {
  onClick: React.MouseEventHandler;
  isCopied: boolean;
  hasFailed: boolean;
}

export type CopyButtonProps = {
  children?: ReactNode;

  /** Render a custom trigger (e.g. the MF `Button` component) instead of the
   *  default plain `<button>`. Receives `onClick` — wire it to the trigger's
   *  own click handler — and `isCopied`/`hasFailed` for conditional styling/label. When
   *  given, `children` is ignored and native button props (`disabled`, etc.)
   *  are not forwarded — apply them to your custom trigger directly. */
  trigger?: (props: CopyButtonTriggerProps) => ReactNode;

  /** Text to copy. Takes precedence over `targetId`/`targetRef`. If none of
   *  `text`, `targetId`, or `targetRef` are given, the trigger's own
   *  rendered text content is copied — note that a custom `trigger` render
   *  prop has no default `<button>` to read text from, so pass `text` or a
   *  `target*` prop alongside it. */
  text?: string;

  /** id of an element whose `textContent` should be copied. If there's no
   *  such element, the copy fails. */
  targetId?: string;

  /** Ref to an element whose `textContent` should be copied. If it holds no
   *  element, the copy fails. */
  targetRef?: RefObject<HTMLElement | null>;

  /** Message shown in the transient tooltip after a successful copy.
   *  Defaults to 'Copied!'. */
  copiedMessage?: ReactNode;

  /** Message shown in the transient tooltip when copying fails: the browser
   *  refused, the page isn't served over https, or the target is missing.
   *  Defaults to 'Copy failed'. */
  failedMessage?: ReactNode;

  /** Called with the reason when copying fails. */
  onCopyError?: (error: unknown) => void;

  /** How long the tooltip stays visible, in ms. Each click restarts it.
   *  Defaults to 1500. */
  displayDuration?: number;

  styles?: StyleOverride;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'style'>;

const wrapperStyle = emotionCss`
  position: relative;
  display: inline-block;
`;

const triggerStyle = emotionCss`
  cursor: pointer;
`;

const bubbleBase = emotionCss`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 8px;
  background-color: var(--mf-content);
  color: var(--mf-text);
  padding: 6px 12px;
  border: 1px solid var(--mf-border-muted);
  border-radius: var(--mf-radius-card);
  z-index: var(--mf-z-high);
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--mf-dur-fast) ease, visibility var(--mf-dur-fast) ease;

  &::before {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border-style: solid;
    border-color: transparent;
    border-width: 8px 8px 0;
    border-top-color: var(--mf-border-muted);
  }
  &::after {
    content: '';
    position: absolute;
    top: calc(100% - 1px);
    left: 50%;
    transform: translateX(-50%);
    border-style: solid;
    border-color: transparent;
    border-width: 7px 7px 0;
    border-top-color: var(--mf-content);
  }
`;

const bubbleVisible = emotionCss`
  opacity: 1;
  visibility: visible;
`;

export const CopyButton = ({
  children,
  trigger,
  text,
  targetId,
  targetRef,
  copiedMessage = 'Copied!',
  failedMessage = 'Copy failed',
  onCopyError,
  displayDuration = 1500,
  styles,
  className,
  onClick,
  ...rest
}: CopyButtonProps): ReactNode => {
  // A new object for every copy, so each click restarts the hide timer.
  const [result, setResult] = useState<{ copied: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isCopied = result?.copied === true;
  const hasFailed = result?.copied === false;

  useEffect(() => {
    if (!result) return undefined;
    const timer = setTimeout(() => setResult(null), displayDuration);
    return () => clearTimeout(timer);
  }, [result, displayDuration]);

  const readText = (): string => {
    if (text !== undefined) return text;
    if (targetId) {
      const target = document.getElementById(targetId);
      if (!target) throw new Error(`CopyButton: no element with id "${targetId}" to copy from`);
      return target.textContent ?? '';
    }
    if (targetRef) {
      if (!targetRef.current) throw new Error('CopyButton: targetRef holds no element to copy from');
      return targetRef.current.textContent ?? '';
    }
    return triggerRef.current?.textContent ?? '';
  };

  const handleClick: React.MouseEventHandler = async event => {
    onClick?.(event as React.MouseEvent<HTMLButtonElement>);

    try {
      // Browsers only provide the clipboard on https pages and localhost.
      if (!navigator.clipboard?.writeText) throw new Error('CopyButton: the clipboard is unavailable on this page');
      await navigator.clipboard.writeText(readText());
      setResult({ copied: true });
    } catch (error) {
      setResult({ copied: false });
      onCopyError?.(error);
    }
  };

  const resolvedStyles = resolveStyles(triggerStyle, styles);

  return (
    <span css={wrapperStyle} className={className}>
      {trigger ? (
        trigger({ onClick: handleClick, isCopied, hasFailed })
      ) : (
        <button
          type="button"
          ref={triggerRef}
          css={resolvedStyles.css}
          style={resolvedStyles.style}
          onClick={handleClick}
          {...rest}
        >
          {children}
        </button>
      )}

      <span css={[bubbleBase, result && bubbleVisible]} role="status">
        {hasFailed ? failedMessage : copiedMessage}
      </span>
    </span>
  );
};

export default CopyButton;
