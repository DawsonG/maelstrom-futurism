import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { css, keyframes } from '@emotion/react';

import Alert, { type AlertVariant } from './Alert';

export type ToastPlacement = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface ToastOptions {
  message?: ReactNode;
  title?: ReactNode;
  variant?: AlertVariant;

  /** Buttons or links shown below the message */
  actions?: ReactNode;

  /** Milliseconds before it dismisses itself. Pass `Infinity` to keep it until dismissed. */
  duration?: number;
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions | string) => number;
  dismiss: (id: number) => void;
}

export interface ToastProviderProps {
  children?: ReactNode;

  /** Corner of the viewport toasts appear in. Default 'bottom-right'. */
  placement?: ToastPlacement;

  /** Default `duration` for toasts that don't set one. Default 5000. */
  duration?: number;
}

interface ToastRecord extends ToastOptions {
  id: number;
}

const ToastContext = createContext<ToastApi | undefined>(undefined);

/** Requires a `ToastProvider` above the calling component. */
export const useToast = (): ToastApi => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

const enter = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

const region = (placement: ToastPlacement) => {
  const [vertical, horizontal] = placement.split('-');
  return css`
    position: fixed;
    inset: auto;
    ${vertical}: 0;
    ${horizontal}: 0;
    z-index: var(--mf-z-top);
    display: flex;
    flex-direction: ${vertical === 'top' ? 'column-reverse' : 'column'};
    gap: 8px;
    width: min(380px, 100vw);
    margin: 0;
    padding: 16px;
    overflow: visible;
    border: 0;
    background: transparent;
    pointer-events: none;
  `;
};

const toastStyle = css`
  box-shadow: var(--mf-shadow-stuck);
  pointer-events: auto;
  animation: ${enter} var(--mf-dur-normal) var(--mf-ease);
`;

interface ToastItemProps {
  record: ToastRecord;
  duration: number;
  isPaused: boolean;
  onDismiss: () => void;
  onHoverChange: (isHovered: boolean) => void;
  onFocusChange: (isFocused: boolean) => void;
}

const ToastItem = ({
  record,
  duration,
  isPaused,
  onDismiss,
  onHoverChange,
  onFocusChange,
}: ToastItemProps): ReactNode => {
  const { variant = 'info', title, message, actions } = record;
  const remaining = useRef(duration);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (isPaused || !Number.isFinite(remaining.current)) return undefined;

    const startedAt = Date.now();
    const timer = setTimeout(() => dismissRef.current(), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
    };
  }, [isPaused]);

  return (
    <Alert
      variant={variant}
      title={title}
      actions={actions}
      onDismiss={onDismiss}
      styles={toastStyle}
      // The region already announces polite messages. Only errors interrupt.
      role={variant === 'alert' ? 'alert' : 'presentation'}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
    >
      {message}
    </Alert>
  );
};

export const ToastProvider = ({
  children,
  placement = 'bottom-right',
  duration = 5000,
}: ToastProviderProps): ReactNode => {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const regionRef = useRef<HTMLElement>(null);
  const nextId = useRef(1);

  const api = useMemo<ToastApi>(
    () => ({
      toast: options => {
        const id = nextId.current;
        nextId.current += 1;
        setToasts(current => [...current, { ...(typeof options === 'string' ? { message: options } : options), id }]);
        return id;
      },
      dismiss: id => setToasts(current => current.filter(record => record.id !== id)),
    }),
    [],
  );

  // Being a popover puts the region in the browser's top layer. Showing it
  // again moves it above a modal dialog that opened after it.
  const newestId = toasts.at(-1)?.id;
  useEffect(() => {
    const element = regionRef.current;
    if (!element?.showPopover || newestId === undefined) return;

    const isShown = element.matches(':popover-open');
    if (isShown && !document.querySelector('dialog:modal')) return;
    if (isShown) element.hidePopover();
    element.showPopover();
  }, [newestId]);

  // Looked up among the current toasts because removing the one under the pointer
  // or focus doesn't reliably fire a leave or blur event.
  const isPaused = toasts.some(({ id }) => id === hoveredId || id === focusedId);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section ref={regionRef} popover="manual" aria-label="Notifications" aria-live="polite" css={region(placement)}>
        {toasts.map(record => (
          <ToastItem
            key={record.id}
            record={record}
            duration={record.duration ?? duration}
            isPaused={isPaused}
            onDismiss={() => api.dismiss(record.id)}
            onHoverChange={isHovered => setHoveredId(isHovered ? record.id : null)}
            onFocusChange={isFocused => setFocusedId(isFocused ? record.id : null)}
          />
        ))}
      </section>
    </ToastContext.Provider>
  );
};
