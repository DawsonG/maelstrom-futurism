import { css, keyframes, type SerializedStyles } from '@emotion/react';
import { EASE_FUNCTION } from '@maelstrom-futurism/core';

import type { Placement } from './Modal';

const modalEnter = keyframes`
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

// The dialog is a full-screen layer that scrolls, so the panel inside it never
// clips. Menus, lists and tooltips can extend past the panel's edges.
//
// `display` overrides the browser hiding a dialog that isn't open yet: React
// focuses an `autoFocus` child just before `showModal`, and hidden elements can't
// take focus.
export const layer = css`
  display: flex;
  flex-direction: column;
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 1.75rem 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: none;
  background: transparent;

  &::backdrop {
    background-color: var(--mf-background);
    opacity: 0.8;
  }
`;

export const drawerLayer = css`
  padding: 0;
`;

export const modal = css`
  position: relative;
  flex: none;
  margin: auto;
  max-width: 85%;
  min-height: 200px;
  padding: 1rem 0.75rem;
  border-radius: var(--mf-radius-card);
  background: var(--mf-content);
  color: var(--mf-text);
  animation: ${modalEnter} var(--mf-dur-normal) ${EASE_FUNCTION};
`;

const drawerSlideIn: Record<Placement, ReturnType<typeof keyframes>> = {
  left: keyframes`from { transform: translateX(-100%); } to { transform: translateX(0); }`,
  right: keyframes`from { transform: translateX(100%); } to { transform: translateX(0); }`,
  top: keyframes`from { transform: translateY(-100%); } to { transform: translateY(0); }`,
  bottom: keyframes`from { transform: translateY(100%); } to { transform: translateY(0); }`,
};

const drawerPlacement: Record<Placement, SerializedStyles> = {
  left: css`
    flex-grow: 1;
    margin-right: auto;
    max-width: 400px;
  `,
  right: css`
    flex-grow: 1;
    margin-left: auto;
    max-width: 400px;
  `,
  top: css`
    margin-bottom: auto;
    width: 100%;
    max-width: 100%;
  `,
  bottom: css`
    margin-top: auto;
    width: 100%;
    max-width: 100%;
  `,
};

export const getDrawerStyle = (placement: Placement): SerializedStyles => css`
  margin: 0;
  border-radius: 0;
  ${drawerPlacement[placement]}
  animation: ${drawerSlideIn[placement]} var(--mf-dur-normal) ${EASE_FUNCTION};
`;

export const modalHeader = css`
  display: flex;
  justify-content: flex-end;
  padding: 0.15rem 0 0.5rem 0;

  .title {
    font-weight: bold;
    text-transform: uppercase;
    flex-grow: 1;
  }
`;

export const modalFooter = css`
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  margin: 1rem -0.75rem -1rem;
  padding: 0.75rem;
  border-top: var(--mf-border-width-thin) solid var(--mf-border-accent);
  background: var(--mf-content);
`;

export const modalCloseButton = css`
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1;
  background-color: transparent;
  color: var(--mf-text);
  opacity: 0.3;
  cursor: pointer;
  border: none;

  &:hover {
    opacity: 1;
  }
`;
