import { forwardRef } from 'react';
import { css } from '@emotion/react';
import { resolveStyles } from '@maelstrom-futurism/core';
import { spinnerStyle } from './Button.styles';
import type { ButtonProps } from './types';

const linkButtonBase = css`
  border: 0;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  color: var(--mf-text);

  &:hover:not(:disabled) {
    color: var(--mf-link);
    text-decoration: underline;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:disabled:not([aria-busy='true']) {
    opacity: 0.4;
  }

  &[aria-busy='true'] {
    cursor: progress;
  }
`;

const LinkButton = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      onClick,
      type = 'button',
      disabled = false,
      loading = false,
      styles,
      style,
      variant: _variant,
      size = 'md',
      outline: _outline,
      ...rest
    },
    ref,
  ) => {
    // The same font size as the other variants at this size, which follows the theme.
    const base = css`
      ${linkButtonBase}
      font-size: var(--mf-button-${size}-font-size);
    `;
    const resolvedStyles = resolveStyles(base, styles, style);

    return (
      <button
        ref={ref}
        css={resolvedStyles.css}
        style={resolvedStyles.style}
        onClick={onClick}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading}
        {...rest}
      >
        {loading ? <span css={spinnerStyle} aria-hidden="true" /> : children}
      </button>
    );
  },
);

export default LinkButton;
