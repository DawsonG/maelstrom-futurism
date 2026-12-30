import { css } from '@emotion/react';

export const selectStyle = css`
  appearance: none;
  cursor: pointer;

  option,
  optgroup {
    background-color: var(--mf-content);
    color: var(--mf-text);
  }
`;

export const smallSelectStyle = css`
  && {
    height: 2rem;
    padding: 0 2rem 0 8px;
    font-size: var(--mf-button-sm-font-size);
  }
`;
