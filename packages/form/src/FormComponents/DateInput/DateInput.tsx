import React, { useEffect, useId, useRef } from 'react';
import { resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';

import {
  outsideContainer,
  fcContainer,
  dateInputStyle,
  helpText as helpTextCss,
  validationStyle,
  validationMessage as validationMessageCss,
  type ValidationState,
} from './styles';
import {
  resolveDateBound,
  isDateDisabled,
  snapToBusinessHours,
  type DateBound,
  type DisabledDay,
  type BusinessHours,
} from './dateHelpers';
import { useRangeGroup } from './RangeGroupContext';
import { mergeRefs, useFormReset } from '../refs';

export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'placeholder'> {
  /** 'date' or 'time' input (Required) */
  type: 'date' | 'time';

  /** A unique (in form) field name (Required) */
  name: string;

  /** The label to display above the input. Leave blank to hide. */
  label?: string;

  /** Help text displayed below the field */
  helpText?: string;

  /** Validation state: error, warning, or success */
  validationState?: ValidationState;

  /** Message displayed below the field when a validationState is set */
  validationMessage?: string;

  /** Earliest allowed date. Pass `"today"` or an ISO date string (`YYYY-MM-DD`). Sets the native `min`, so an earlier value fails validation. */
  minDate?: DateBound;

  /** Latest allowed date. Pass `"today"` or an ISO date string (`YYYY-MM-DD`). Sets the native `max`, so a later value fails validation. */
  maxDate?: DateBound;

  /**
   * Reject selections matching any of these rules: `"weekends"`, a day name
   * (e.g. `"Monday"`), or an ISO date (`YYYY-MM-DD`). A matching value fails validation
   * with `disabledDaysMessage`.
   */
  disabledDays?: DisabledDay[];

  /** The validation message for a date matching `disabledDays`. Defaults to 'This date is not available.' */
  disabledDaysMessage?: string;

  /** For `type="time"`: on blur, snap values outside `{ start, end }` (HH:mm) to the nearest boundary */
  businessHours?: BusinessHours;

  /**
   * Pairs this field with others inside the same `<RangeGroup>`. The `"end"`
   * field's `min` follows the `"start"` field's value, unless its own `minDate` is later.
   */
  rangeGroup?: 'start' | 'end';

  /** @deprecated Pass `ref` instead. */
  forwardedRef?: React.Ref<HTMLInputElement>;

  /** Style override applied to the outer container. */
  styles?: StyleOverride;

  /** className applied to the outer container */
  className?: string;
}

const DateInput = React.forwardRef(
  (
    {
      type,
      id,
      name,
      label,
      helpText,
      validationState,
      validationMessage,
      minDate,
      maxDate,
      disabledDays,
      disabledDaysMessage = 'This date is not available.',
      businessHours,
      rangeGroup,
      styles,
      className,
      onChange,
      onBlur,
      min,
      max,
      value,
      forwardedRef,
      ...rest
    }: DateInputProps,
    ref?: React.Ref<HTMLInputElement>,
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const inputRef = useRef<HTMLInputElement>(null);
    const group = useRangeGroup();
    const setStartValue = rangeGroup === 'start' ? group?.setStartValue : undefined;

    const resolvedStyles = resolveStyles(outsideContainer, styles);

    const ownMin = resolveDateBound(minDate) ?? min;
    const startValue = rangeGroup === 'end' ? group?.startValue : undefined;
    const resolvedMin = startValue && !(ownMin && String(ownMin) > startValue) ? startValue : ownMin;
    const resolvedMax = resolveDateBound(maxDate) ?? max;

    const checkDisabledDay = (el: HTMLInputElement) => {
      el.setCustomValidity(isDateDisabled(el.value, disabledDays) ? disabledDaysMessage : '');
    };

    // biome-ignore lint/correctness/useExhaustiveDependencies: a new `value` updates the range group and the field's validity.
    useEffect(() => {
      const el = inputRef.current;
      if (!el) return;
      setStartValue?.(el.value || undefined);
      checkDisabledDay(el);
    }, [setStartValue, value, disabledDays, disabledDaysMessage]);

    useFormReset(inputRef, el => {
      setStartValue?.(el.value || undefined);
      checkDisabledDay(el as HTMLInputElement);
    });

    useEffect(() => {
      const el = inputRef.current;
      if (!el || !startValue || !el.value || el.value >= startValue) return;

      const nativeValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      nativeValueSetter?.call(el, '');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, [startValue]);

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = e => {
      checkDisabledDay(e.target);
      setStartValue?.(e.target.value || undefined);
      onChange?.(e);
    };

    const handleBlur: React.FocusEventHandler<HTMLInputElement> = e => {
      if (type === 'time' && businessHours) {
        const snapped = snapToBusinessHours(e.target.value, businessHours);
        if (snapped !== e.target.value) {
          const nativeValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          nativeValueSetter?.call(e.target, snapped);
          e.target.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      onBlur?.(e);
    };

    return (
      <div css={resolvedStyles.css} style={resolvedStyles.style} className={className}>
        <div css={[fcContainer, dateInputStyle, validationState && validationStyle(validationState)]}>
          <input
            id={fieldId}
            name={name}
            type={type}
            ref={mergeRefs(ref, forwardedRef, inputRef)}
            placeholder=" "
            min={resolvedMin}
            max={resolvedMax}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            {...rest}
          />
          {label && <label htmlFor={fieldId}>{label}</label>}
        </div>
        {validationMessage && validationState && (
          <span css={validationMessageCss(validationState)}>{validationMessage}</span>
        )}
        {helpText && !validationMessage && <span css={helpTextCss}>{helpText}</span>}
      </div>
    );
  },
);

export default DateInput;
