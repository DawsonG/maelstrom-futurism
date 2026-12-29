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

// `display` overrides the browser hiding a dialog that isn't open yet: React
// focuses an `autoFocus` child just before `showModal`, and hidden elements can't
// take focus.
export const modal = css`
  display: block;
  position: fixed;
  inset: 0;
  margin: auto;
  max-width: 85%;
  max-height: calc(100dvh - 3.5rem);
  min-height: 200px;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 1rem 0.75rem;
  border: none;
  border-radius: var(--mf-radius-card);
  background: var(--mf-content);
  color: var(--mf-text);
  animation: ${modalEnter} var(--mf-dur-normal) ${EASE_FUNCTION};

  &::backdrop {
    background-color: var(--mf-background);
    opacity: 0.8;
  }
`;

const drawerSlideIn: Record<Placement, ReturnType<typeof keyframes>> = {
  left: keyframes`from { transform: translateX(-100%); } to { transform: translateX(0); }`,
  right: keyframes`from { transform: translateX(100%); } to { transform: translateX(0); }`,
  top: keyframes`from { transform: translateY(-100%); } to { transform: translateY(0); }`,
  bottom: keyframes`from { transform: translateY(100%); } to { transform: translateY(0); }`,
};

const drawerPlacement: Record<Placement, SerializedStyles> = {
  left: css`
    inset: 0 auto 0 0;
    height: 100dvh;
    max-width: 400px;
  `,
  right: css`
    inset: 0 0 0 auto;
    height: 100dvh;
    max-width: 400px;
  `,
  top: css`
    inset: 0 0 auto;
    width: 100%;
    max-width: 100%;
  `,
  bottom: css`
    inset: auto 0 0;
    width: 100%;
    max-width: 100%;
  `,
};

export const getDrawerStyle = (placement: Placement): SerializedStyles => css`
  margin: 0;
  max-height: 100dvh;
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
  bottom: -1rem;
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
