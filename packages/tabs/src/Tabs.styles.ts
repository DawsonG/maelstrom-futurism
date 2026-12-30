import { css } from '@emotion/react';

export const tabList = css`
  display: flex;
  gap: 2px;
  overflow-x: auto;
  border-bottom: var(--mf-border-width-thin) solid var(--mf-border-accent);
`;

export const tab = css`
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border: 0;
  border-bottom: var(--mf-border-width-medium) solid transparent;
  background: transparent;
  color: var(--mf-text-muted);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--mf-dur-fast) var(--mf-ease), border-color var(--mf-dur-fast) var(--mf-ease);

  &:hover:not(:disabled) {
    color: var(--mf-text);
  }

  &[aria-selected='true'] {
    color: var(--mf-text);
    border-bottom-color: var(--mf-active);
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const innerEdge = { left: 'right', right: 'left' } as const;

export const sideList = (side: 'left' | 'right') => css`
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-${innerEdge[side]}: var(--mf-border-width-thin) solid var(--mf-border-accent);

  & > [role='tab'] {
    justify-content: space-between;
    border-bottom: 0;
    border-${innerEdge[side]}: var(--mf-border-width-medium) solid transparent;
    text-align: left;
  }

  & > [role='tab'][aria-selected='true'] {
    border-${innerEdge[side]}-color: var(--mf-active);
  }
`;

export const sideLayout = (side: 'left' | 'right') => css`
  display: flex;
  flex-direction: ${side === 'left' ? 'row' : 'row-reverse'};
  gap: var(--mf-space-3);

  & > [role='tablist'] {
    flex: none;
    min-width: min-content;
    max-width: 40%;
  }

  & > [role='tabpanel'] {
    flex: 1;
    min-width: 0;
  }
`;

export const count = css`
  padding: 1px 7px;
  border-radius: var(--mf-radius-pill);
  background: var(--mf-surface-press);
  color: var(--mf-text);
  font-size: 0.75rem;
`;

export const panel = css`
  padding-top: var(--mf-space-3);
`;
