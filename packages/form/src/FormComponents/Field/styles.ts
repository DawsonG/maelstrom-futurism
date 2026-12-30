import { css } from '@emotion/react';
import { EASE_FUNCTION } from '@maelstrom-futurism/core';
import type { ValidationState } from '../Input/styles';

/** The outlined box shared by Select and Combobox, matching the normal Input. */
export const fieldBox = (state?: ValidationState) => css`
  position: relative;
  background-color: inherit;

  &:has(> label) {
    margin-top: 14px;
  }

  & > select,
  & > input {
    width: 100%;
    height: 3rem;
    padding: 0 2.5rem 0 10px;
    border: none;
    border-radius: var(--mf-radius-input);
    outline: var(--mf-border-width-thin) solid ${state ? `var(--mf-${state})` : 'var(--mf-secondary)'};
    outline-offset: 0;
    background: transparent;
    color: var(--mf-text);
    font-family: inherit;
    font-size: var(--mf-size-base);
    transition: outline-color var(--mf-dur-fast) ${EASE_FUNCTION};
  }

  & > select:hover:not(:disabled, :focus),
  & > input:hover:not(:disabled, :focus) {
    outline-color: ${state ? `var(--mf-${state})` : 'var(--mf-text)'};
  }

  & > select:focus,
  & > input:focus {
    outline: var(--mf-border-width-medium) solid ${state ? `var(--mf-${state})` : 'var(--mf-focus)'};
  }

  & > select:disabled,
  & > input:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  & > label {
    position: absolute;
    top: 0;
    left: 10px;
    transform: translateY(-50%);
    padding: 0 5px;
    background-color: inherit;
    color: var(--mf-text-muted);
    font-size: 1rem;
    line-height: 1;
    pointer-events: none;
  }

  &:focus-within > label {
    color: var(--mf-focus);
  }
`;

export const chevron = css`
  position: absolute;
  top: 50%;
  right: 10px;
  display: inline-flex;
  transform: translateY(-50%);
  color: var(--mf-text-muted);
  pointer-events: none;
`;
