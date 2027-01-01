import { type ReactNode, useId, useLayoutEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { css, type SerializedStyles } from '@emotion/react';
import { resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';

import { drawerLayer, getDrawerStyle, layer, modal, modalCloseButton, modalFooter, modalHeader } from './Modal.styles';
import { lockScroll } from './scrollLock';

export type Sizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Variant = 'default' | 'drawer';
export type Placement = 'left' | 'right' | 'top' | 'bottom';

const getSizeStyle = (size?: Sizes): SerializedStyles | null => {
  switch (size) {
    case 'xs':
      return css`width: 360px;`;
    case 'sm':
      return css`width: 500px;`;
    case 'md':
      return css`width: 760px;`;
    case 'lg':
      return css`width: 900px;`;
    case 'xl':
      return css`width: 1100px;`;
    default:
      return null;
  }
};

export interface ModalProps {
  /** Shown in the header, and used as the dialog's accessible name. */
  title?: string;
  /** Accessible name for a modal without a `title`. */
  'aria-label'?: string;
  /** Actions or metadata, kept in view at the bottom while the body scrolls. */
  footer?: ReactNode;
  children?: ReactNode;
  /** Style override targeting the modal panel. */
  styles?: StyleOverride;
  className?: string;
  size?: Sizes;
  /** Modal chrome, or an edge-anchored drawer */
  variant?: Variant;
  /** Edge the drawer slides in from. Only used when variant="drawer" */
  placement?: Placement;
  isShowing?: boolean | (() => void);
  hide: () => void;
}

const ModalDialog = ({
  title,
  'aria-label': ariaLabel,
  footer,
  children,
  hide,
  styles,
  className,
  size,
  variant = 'default',
  placement = 'right',
}: Omit<ModalProps, 'isShowing'>): ReactNode => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressStartedOnBackdrop = useRef(false);
  const autoFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  // Read during the first render, before an `autoFocus` child can take focus.
  const [opener] = useState(() => document.activeElement);
  const [opensAsDrawer] = useState(variant === 'drawer');

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    // Kept in a ref because StrictMode runs this twice, and the cleanup in between moves focus.
    if (dialog.contains(document.activeElement)) autoFocused.current = document.activeElement as HTMLElement;
    dialog.showModal();
    autoFocused.current?.focus();
    // A drawer starts off-screen in its slide-in, so focusing into it scrolls the layer away from the edge.
    if (opensAsDrawer) dialog.scrollTo(0, 0);
    const unlockScroll = lockScroll();

    return () => {
      dialog.close();
      unlockScroll();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [opener, opensAsDrawer]);

  const modalCss =
    variant === 'drawer' ? css`${modal}${getDrawerStyle(placement)}` : css`${modal}${getSizeStyle(size)}`;
  const resolvedStyles = resolveStyles(modalCss, styles);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop has Escape as its keyboard equivalent.
    <dialog
      ref={dialogRef}
      // biome-ignore lint/a11y/noRedundantRoles: redundant for assistive tech, but consumers select on the attribute.
      role="dialog"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : ariaLabel}
      css={[layer, variant === 'drawer' && drawerLayer]}
      onCancel={event => {
        // `cancel` also bubbles up from file inputs.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        hide();
      }}
      onClose={event => {
        // Closed by the browser or a `<form method="dialog">`, so sync the owner.
        if (event.target === event.currentTarget && !event.currentTarget.open) hide();
      }}
      // The dialog itself only receives presses outside the panel.
      onMouseDown={event => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={event => {
        if (pressStartedOnBackdrop.current && event.target === event.currentTarget) hide();
      }}
    >
      <div css={resolvedStyles.css} style={resolvedStyles.style} className={className}>
        <div css={modalHeader}>
          <div className="title" id={titleId}>
            {title}
          </div>
          <button type="button" css={modalCloseButton} aria-label="Close" onClick={hide}>
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        {children}

        {footer && <footer css={modalFooter}>{footer}</footer>}
      </div>
    </dialog>
  );
};

const Modal = ({ isShowing, ...rest }: ModalProps): ReactNode =>
  isShowing ? ReactDOM.createPortal(<ModalDialog {...rest} />, document.body) : null;

export default Modal;
