import { forwardRef, type ReactNode, type SelectHTMLAttributes, useId } from 'react';
import { Field, type FieldProps } from '../Field';
import { selectStyle, smallSelectStyle } from './styles';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectOptionGroup {
  label: string;
  options: SelectOption[];
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'multiple' | 'size' | keyof FieldProps>,
    FieldProps {
  /** A unique (in form) field name. Needed only when the field is submitted with a form. */
  name?: string;

  /** Options, optionally grouped. Pass `<option>` children instead for full control. */
  options?: (SelectOption | SelectOptionGroup)[];

  /** Text shown until something is chosen. It can't be chosen itself. */
  placeholder?: string;

  /** `sm` lines up with small buttons, for use in rows and toolbars. Defaults to `md`. */
  size?: 'sm' | 'md';
}

const renderOption = ({ value, label, disabled }: SelectOption): ReactNode => (
  <option key={value} value={value} disabled={disabled}>
    {label}
  </option>
);

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      name,
      label,
      options = [],
      placeholder,
      helpText,
      size = 'md',
      fullWidth,
      validationState,
      validationMessage,
      styles,
      className,
      id,
      value,
      defaultValue,
      children,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const initialValue = defaultValue ?? (placeholder ? '' : undefined);

    return (
      <Field
        id={fieldId}
        label={label}
        helpText={helpText}
        fullWidth={fullWidth}
        validationState={validationState}
        validationMessage={validationMessage}
        styles={styles}
        className={className}
      >
        {controlProps => (
          <select
            {...rest}
            aria-describedby={
              [controlProps['aria-describedby'], ariaDescribedBy].filter(Boolean).join(' ') || undefined
            }
            aria-invalid={controlProps['aria-invalid'] ?? ariaInvalid}
            id={fieldId}
            name={name}
            ref={ref}
            css={[selectStyle, size === 'sm' && smallSelectStyle]}
            value={value}
            defaultValue={value === undefined ? initialValue : undefined}
          >
            {placeholder && (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            )}
            {options.map(option =>
              'options' in option ? (
                <optgroup key={option.label} label={option.label} disabled={option.disabled}>
                  {option.options.map(renderOption)}
                </optgroup>
              ) : (
                renderOption(option)
              ),
            )}
            {children}
          </select>
        )}
      </Field>
    );
  },
);

export default Select;
