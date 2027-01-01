import type { HTMLAttributes, ReactNode } from 'react';
import { buttonGroupStyle } from './Button.styles';

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** Joins buttons into one segmented control. Give it an `aria-label` describing the group. */
const ButtonGroup = ({ children, ...rest }: ButtonGroupProps): ReactNode => (
  // biome-ignore lint/a11y/useSemanticElements: a <fieldset> groups form fields, and brings a border, padding and min-width to undo.
  <div role="group" css={buttonGroupStyle} {...rest}>
    {children}
  </div>
);

export default ButtonGroup;
