import type React from 'react';
import { useEffect, useRef, useState } from 'react';

import { checkboxGroupContainer, groupLabel, helpText as helpTextCss, optionsContainer } from './styles';
import Checkbox, { type CheckboxVariant } from './Checkbox';

export interface CheckboxOption {
  /** The value submitted with the form */
  value: string;

  /** The label displayed next to the checkbox */
  label: string;

  /** Whether this option is disabled */
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  /**
   * A unique field name for the group (Required)
   */
  name: string;

  /**
   * The label displayed above the group
   */
  label?: string;

  /**
   * Help text displayed below the group
   */
  helpText?: string;

  /**
   * Array of checkbox options to render
   */
  options: CheckboxOption[];

  /**
   * The currently checked values (controlled)
   */
  value?: string[];

  /**
   * The initially checked values (uncontrolled)
   */
  defaultValue?: string[];

  /**
   * Called when the set of checked values changes
   */
  onChange?: (values: string[]) => void;

  /**
   * Require at least one checked option before the form can be submitted
   */
  required?: boolean;

  /**
   * The validation message shown when `required` and nothing is checked.
   * Defaults to 'Select at least one option.'
   */
  requiredMessage?: string;

  /**
   * 'default' renders standard material-style checkboxes; 'switch' renders
   * pill-shaped track+thumb toggles. Applies to every option in the group.
   */
  variant?: CheckboxVariant;
}

const CheckboxGroup = ({
  name,
  label,
  helpText,
  options,
  value,
  defaultValue,
  onChange,
  required,
  requiredMessage = 'Select at least one option.',
  variant,
}: CheckboxGroupProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue ?? []);
  const checkedValues = value ?? internalValue;
  const firstEnabled = options.find(option => !option.disabled);
  const firstEnabledRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstEnabledRef.current?.setCustomValidity(required && checkedValues.length === 0 ? requiredMessage : '');
  }, [required, requiredMessage, checkedValues.length]);

  const handleChange = (e: React.FormEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    const next = target.checked ? [...checkedValues, target.value] : checkedValues.filter(v => v !== target.value);
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  return (
    <div css={checkboxGroupContainer}>
      {label && (
        <span css={groupLabel}>
          {label}
          {required && ' *'}
        </span>
      )}
      <div css={optionsContainer}>
        {options.map(option => (
          <Checkbox
            key={option.value}
            ref={option === firstEnabled ? firstEnabledRef : undefined}
            name={name}
            value={option.value}
            label={option.label}
            disabled={option.disabled}
            variant={variant}
            checked={value !== undefined ? value.includes(option.value) : undefined}
            defaultChecked={
              value === undefined && defaultValue !== undefined ? defaultValue.includes(option.value) : undefined
            }
            onChange={handleChange}
          />
        ))}
      </div>
      {helpText && <span css={helpTextCss}>{helpText}</span>}
    </div>
  );
};

export default CheckboxGroup;
