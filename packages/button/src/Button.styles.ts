import { css, keyframes, type SerializedStyles } from '@emotion/react';

export const ripple: SerializedStyles = keyframes`
  to {
    opacity  : 0;
    transform: scale(2);
  }
`;

export const buttonStyle = css`
  cursor: pointer;
  margin: 6px 5px 0px 0px;
  border: none;

  position: relative;
  overflow: hidden;

  &:active:not(:disabled) {
    filter: brightness(0.85);
    transform: scale(0.98);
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

  div.rippleContainer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;

    span {
      transform: scale(0);
      border-radius: 100%;
      position: absolute;
      opacity: 0.75;
      background-color: #fff;
      animation: ${ripple} var(--mf-dur-ripple);
    }
  }
`;

const spin: SerializedStyles = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

export const spinnerStyle = css`
  display: inline-block;
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 100%;
  opacity: 0.85;
  animation: ${spin} 0.6s linear infinite;
  vertical-align: -0.2em;
`;

export const buttonGroupStyle = css`
  & button:first-of-type {
    border-top-right-radius: 0px;
    border-bottom-right-radius: 0px;
    margin-right: 0;
  }

  & button:not(:first-of-type):not(:last-child) {
    border-radius: 0px;
    margin-left: 0;
    margin-right: 0;
  }

  & button:last-of-type {
    border-top-left-radius: 0px;
    border-bottom-left-radius: 0px;
    margin-left: 0;
  }
`;
