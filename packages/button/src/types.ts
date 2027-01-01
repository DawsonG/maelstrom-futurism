import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { StyleOverride } from '@maelstrom-futurism/core';

export type ButtonVariant = 'primary' | 'secondary' | 'cancel' | 'ghost' | 'link' | 'outline';
export type ButtonType = 'button' | 'submit' | 'reset';
export type Sizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  children?: ReactNode;

  /** 'button' (the default), 'submit' or 'reset' */
  type?: ButtonType;

  /** Style override — accepts Emotion SerializedStyles (composed with the
   *  button's base class) or plain CSSProperties (applied inline). */
  styles?: StyleOverride;

  size?: Sizes;
  variant?: ButtonVariant;
  outline?: boolean;

  /** Shows an inline spinner in place of `children` and disables the button.
   *  The button's rendered width is preserved via `min-width` so it doesn't
   *  shrink when its content is swapped out. */
  loading?: boolean;
}
