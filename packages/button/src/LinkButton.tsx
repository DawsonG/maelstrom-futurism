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
  font-size: 16px;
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
      size: _size,
      outline: _outline,
      ...rest
    },
    ref,
  ) => {
    const resolvedStyles = resolveStyles(linkButtonBase, styles, style);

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
