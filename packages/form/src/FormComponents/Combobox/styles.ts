import { css } from '@emotion/react';

export const listbox = css`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: var(--mf-z-high);
  width: 100%;
  max-height: 260px;
  margin: 0;
  padding: 4px;
  overflow-y: auto;
  list-style: none;
  background: var(--mf-content);
  border: var(--mf-border-width-thin) solid var(--mf-border-accent);
  border-radius: var(--mf-radius-input);
`;

export const optionStyle = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: calc(var(--mf-radius-input) - 2px);
  color: var(--mf-text);
  cursor: pointer;

  &[data-active='true'] {
    background: var(--mf-surface-hover);
  }

  &[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const emptyStyle = css`
  padding: 8px 10px;
  color: var(--mf-text-muted);
`;
