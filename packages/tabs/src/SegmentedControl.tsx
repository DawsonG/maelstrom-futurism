import { type ReactNode, useId } from 'react';
import { css } from '@emotion/react';
import { resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';

export interface SegmentedControlOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<Value extends string = string> {
  options: SegmentedControlOption<Value>[];

  /** The chosen option (controlled) */
  value?: Value;

  /** The initially chosen option (uncontrolled) */
  defaultValue?: Value;

  onChange?: (value: Value) => void;

  /** Field name. Leave it out to keep the control from being submitted with a form. */
  name?: string;

  /** Accessible name for the group */
  'aria-label'?: string;

  disabled?: boolean;

  /** Style override targeting the outer container. */
  styles?: StyleOverride;
  className?: string;
}

const container = css`
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: var(--mf-border-width-thin) solid var(--mf-border-accent);
  border-radius: var(--mf-radius-pill);
  background: var(--mf-background);
`;

const segment = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: var(--mf-radius-pill);
  color: var(--mf-text);
  font-size: 0.875rem;
  cursor: pointer;
  user-select: none;
  transition: background var(--mf-dur-fast) var(--mf-ease);

  &:hover {
    background: var(--mf-surface-hover);
  }

  &:has(input:checked) {
    background: var(--mf-primary);
  }

  &:has(input:focus-visible) {
    outline: var(--mf-border-width-medium) solid var(--mf-focus);
    outline-offset: 2px;
  }

  &:has(input:disabled) {
    opacity: 0.4;
    cursor: not-allowed;
  }

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
`;

const SegmentedControl = <Value extends string>({
  options,
  value,
  defaultValue,
  onChange,
  name,
  'aria-label': ariaLabel,
  disabled,
  styles,
  className,
}: SegmentedControlProps<Value>): ReactNode => {
  const generatedName = useId();

  const resolvedStyles = resolveStyles(container, styles);

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      css={resolvedStyles.css}
      style={resolvedStyles.style}
      className={className}
    >
      {options.map(option => (
        <label key={option.value} css={segment}>
          <input
            type="radio"
            name={name ?? generatedName}
            // Radios need a shared name to act as a group. An empty `form`
            // keeps a generated one out of the surrounding form's data.
            form={name ? undefined : ''}
            value={option.value}
            disabled={disabled || option.disabled}
            checked={value === undefined ? undefined : value === option.value}
            defaultChecked={value === undefined ? defaultValue === option.value : undefined}
            onChange={() => onChange?.(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};

export default SegmentedControl;
