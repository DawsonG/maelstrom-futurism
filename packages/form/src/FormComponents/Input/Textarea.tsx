import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { css } from '@emotion/react';
import { EASE_FUNCTION, resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';

import type { Variant } from './Input';
import {
  outsideContainer,
  validationStyle,
  validationMessage as validationMessageCss,
  helpText as helpTextCss,
  fullWidthStyle,
  characterCount as characterCountCss,
  type ValidationState,
} from './styles';
import { applyCustomValidity, type ErrorMessages } from './validation';
import { mergeRefs, useFormReset } from '../refs';

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label?: string;

  /** Normal or Material variant */
  variant?: Variant;

  /** Help text displayed below the field */
  helpText?: string;

  validationState?: ValidationState;
  validationMessage?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;

  /** Grow the textarea to fit its content instead of scrolling */
  autosize?: boolean;

  /** Stretch the textarea to fill the width of its container */
  fullWidth?: boolean;

  /** Show a `n/maxLength` character count label below the field. Requires `maxLength`. */
  showCharacterCount?: boolean;

  /** Submit the enclosing form on Ctrl/Cmd+Enter */
  submitOnEnter?: boolean;

  /**
   * Custom messages for native validation failures, keyed by `ValidityState` flag
   * (e.g. `valueMissing`, `tooLong`, `tooShort`). Applied via `setCustomValidity()`.
   */
  errorMessages?: ErrorMessages;

  /** Style override applied to the outer container. */
  styles?: StyleOverride;

  /** className applied to the outer container */
  className?: string;
}

const containerCss = css`
    margin-top: 0.5em;

    label {
        color: var(--mf-text-muted);
    }

    &:focus-within label {
        color: var(--mf-focus);
    }
`;

const textAreaStyles = css`
    border: solid 1px var(--mf-content);
    border-radius: var(--mf-radius-input);
    padding: 0.5em 1em;
    width: 100%;
    font-size: 1em;
    color: var(--mf-text);
    background-color: var(--mf-content);
    outline: 1px solid var(--mf-secondary);
    transition: outline-color var(--mf-dur-fast) ${EASE_FUNCTION};

    &:hover {
        outline-color: var(--mf-text);
    }

    &:focus {
        outline-color: var(--mf-focus);
    }
`;

const materialTextAreaStyles = css`
    border: none;
    border-bottom: solid var(--mf-border-width-medium) var(--mf-secondary);
    border-radius: 0;
    padding: 0.5em 10px;
    width: 100%;
    font-size: 1em;
    color: var(--mf-text);
    background-color: transparent;
    outline: none;
    transition: border-color var(--mf-dur-fast) ${EASE_FUNCTION};

    &:hover {
        border-bottom-color: var(--mf-text);
    }

    &:focus {
        border-bottom-color: var(--mf-focus);
    }
`;

const fitHeight = (el: HTMLTextAreaElement) => {
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
};

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      id,
      name,
      label,
      variant = 'normal',
      helpText,
      value,
      defaultValue,
      onChange,
      maxLength,
      validationState,
      validationMessage,
      autosize,
      fullWidth,
      showCharacterCount,
      submitOnEnter,
      errorMessages,
      styles,
      className,
      onKeyDown,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [internalValue, setInternalValue] = useState(() => String(value ?? defaultValue ?? ''));
    const resolvedStyles = resolveStyles(outsideContainer, styles);

    useEffect(() => {
      if (showCharacterCount && value !== undefined) setInternalValue(String(value));
    }, [showCharacterCount, value]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: a `value` or `defaultValue` set from code can change the field's validity.
    useEffect(() => {
      const el = textareaRef.current;
      if (el) applyCustomValidity(el, errorMessages);
    }, [errorMessages, value, defaultValue]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: a new `value` changes the height to fit.
    useEffect(() => {
      if (autosize && textareaRef.current) fitHeight(textareaRef.current);
    }, [autosize, value]);

    useFormReset(textareaRef, el => {
      applyCustomValidity(el, errorMessages);
      if (showCharacterCount) setInternalValue(el.value);
      if (autosize) fitHeight(el as HTMLTextAreaElement);
    });

    const handleChange: React.ChangeEventHandler<HTMLTextAreaElement> = e => {
      applyCustomValidity(e.target, errorMessages);
      if (showCharacterCount) setInternalValue(e.target.value);
      if (autosize && value === undefined) fitHeight(e.target);
      onChange?.(e);
    };

    const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = e => {
      if (submitOnEnter && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.currentTarget.form?.requestSubmit();
      }
      onKeyDown?.(e);
    };

    return (
      <div
        css={[
          resolvedStyles.css,
          containerCss,
          fullWidth && fullWidthStyle,
          validationState && validationStyle(validationState, variant),
        ]}
        style={resolvedStyles.style}
        className={className}
      >
        {label && <label htmlFor={fieldId}>{label}</label>}
        <textarea
          id={fieldId}
          name={name}
          ref={mergeRefs(ref, textareaRef)}
          css={variant === 'material' ? materialTextAreaStyles : textAreaStyles}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          maxLength={maxLength}
          {...rest}
        />
        {validationMessage && validationState && (
          <span css={validationMessageCss(validationState)}>{validationMessage}</span>
        )}
        {helpText && !validationMessage && <span css={helpTextCss}>{helpText}</span>}
        {showCharacterCount && typeof maxLength === 'number' && (
          <span css={characterCountCss}>{`${internalValue.length}/${maxLength}`}</span>
        )}
      </div>
    );
  },
);

export default TextArea;
