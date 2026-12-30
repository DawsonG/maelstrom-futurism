import type { HTMLAttributes, ReactNode } from 'react';
import { css } from '@emotion/react';
import { resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';
import { Icon, type IconName } from '@maelstrom-futurism/icons';

export type AlertVariant = 'info' | 'success' | 'warning' | 'alert';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant;
  title?: ReactNode;
  children?: ReactNode;

  /** Buttons or links shown below the message */
  actions?: ReactNode;

  /** Shows a dismiss button that calls this. The owner decides what to hide. */
  onDismiss?: () => void;

  /** Style override targeting the outer container. */
  styles?: StyleOverride;
}

const ICONS: Record<AlertVariant, IconName> = {
  info: 'Info',
  success: 'Check',
  warning: 'Alert',
  alert: 'Alert',
};

const container = (variant: AlertVariant) => css`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  border: var(--mf-border-width-thin) solid var(--mf-${variant});
  border-radius: var(--mf-radius-input);
  background: color-mix(in srgb, var(--mf-${variant}) 15%, var(--mf-content));
  color: var(--mf-text);
`;

const iconStyle = (variant: AlertVariant) => css`
  display: inline-flex;
  flex: none;
  color: var(--mf-${variant});
`;

const body = css`
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const titleStyle = css`
  font-weight: 500;
`;

const actionsStyle = css`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`;

const dismissStyle = css`
  display: inline-flex;
  flex: none;
  padding: 0;
  border: 0;
  background: none;
  color: var(--mf-text-muted);
  cursor: pointer;

  &:hover {
    color: var(--mf-text);
  }
`;

const Alert = ({
  variant = 'info',
  title,
  children,
  actions,
  onDismiss,
  styles,
  style,
  ...rest
}: AlertProps): ReactNode => {
  const base = container(variant);
  const resolvedStyles = resolveStyles(base, styles, style);

  return (
    <div
      role={variant === 'alert' ? 'alert' : 'status'}
      css={resolvedStyles.css}
      style={resolvedStyles.style}
      {...rest}
    >
      <span css={iconStyle(variant)} aria-hidden="true">
        <Icon icon={ICONS[variant]} />
      </span>
      <div css={body}>
        {title && <div css={titleStyle}>{title}</div>}
        {children && <div>{children}</div>}
        {actions && <div css={actionsStyle}>{actions}</div>}
      </div>
      {onDismiss && (
        <button type="button" css={dismissStyle} aria-label="Dismiss" onClick={onDismiss}>
          <Icon icon="Close" size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default Alert;
