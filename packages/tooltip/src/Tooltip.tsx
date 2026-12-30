import {
  cloneElement,
  type FocusEvent,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { composeStyles, resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';

import * as tooltipStyles from './Tooltip.styles';

const positionStyles = {
  top: tooltipStyles.top,
  bottom: tooltipStyles.bottom,
  left: tooltipStyles.left,
  right: tooltipStyles.right,
};

export interface TooltipProps {
  content: ReactNode;
  /** The element the tooltip describes. Make it focusable, such as a button or link, so keyboard users can open the tooltip. */
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** 'hover' also opens on keyboard focus. */
  trigger?: 'hover' | 'click';
  /** Style override targeting the tooltip popup. */
  styles?: StyleOverride;
  className?: string;
}

/** Points the trigger at the tooltip so screen readers announce its content. */
const describe = (children: ReactNode, tooltipId: string): ReactNode => {
  if (isValidElement(children) && children.type !== Fragment) {
    const trigger = children as ReactElement<{ 'aria-describedby'?: string }>;
    const existing = trigger.props['aria-describedby'];
    return cloneElement(trigger, { 'aria-describedby': existing ? `${existing} ${tooltipId}` : tooltipId });
  }
  return <span aria-describedby={tooltipId}>{children}</span>;
};

const Tooltip = ({
  content,
  children,
  position = 'top',
  trigger = 'hover',
  styles,
  className,
}: TooltipProps): ReactNode => {
  const [isVisible, setIsVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!isVisible) return undefined;

    const handleClickOutside = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setIsVisible(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // Keeps an enclosing modal dialog from closing on the same key press.
      event.preventDefault();
      setIsVisible(false);
    };

    if (trigger === 'click') document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisible, trigger]);

  // Hover and keyboard focus each keep a hover tooltip open, so it closes only once neither holds it. Focus from a
  // click doesn't count, so the tooltip still closes when the mouse moves away from a clicked trigger.
  const hasKeyboardFocus = useRef(false);

  const handleFocus = (event: FocusEvent) => {
    hasKeyboardFocus.current = event.target.matches(':focus-visible');
    if (trigger === 'hover') setIsVisible(true);
  };

  const handleBlur = (event: FocusEvent) => {
    const { currentTarget, relatedTarget } = event;
    if (currentTarget.contains(relatedTarget)) return;
    hasKeyboardFocus.current = false;
    if (trigger === 'hover' && !currentTarget.matches(':hover')) setIsVisible(false);
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover' && !hasKeyboardFocus.current) setIsVisible(false);
  };

  // Compose all internal layers into a single base class:
  //   base → position → visible (when shown)
  // Consumer's override is then composed on top so it always wins.
  const internalBase = composeStyles(
    tooltipStyles.base,
    isVisible ? [positionStyles[position], tooltipStyles.visible] : [positionStyles[position]],
  );

  const resolvedStyles = resolveStyles(internalBase, styles);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/noNoninteractiveElementInteractions lint/a11y/useKeyWithClickEvents: these handle events bubbling from the focusable child, whose Enter or Space fires the click.
    <div
      ref={wrapperRef}
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => trigger === 'hover' && setIsVisible(true)}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={() => trigger === 'click' && setIsVisible(v => !v)}
    >
      {describe(children, tooltipId)}

      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions lint/a11y/useKeyWithClickEvents: only keeps a click inside the tooltip from toggling it. */}
      <div
        id={tooltipId}
        role="tooltip"
        onClick={e => e.stopPropagation()}
        css={resolvedStyles.css}
        style={resolvedStyles.style}
        className={className}
      >
        {content}
      </div>
    </div>
  );
};

export default Tooltip;
