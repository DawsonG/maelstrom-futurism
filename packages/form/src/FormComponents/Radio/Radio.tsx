import React, { useId } from 'react';

import { materialStyledRadio } from './styles';

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /**
   * A unique (in form) field name (Required)
   */
  name: string;

  /**
   * The value this radio option represents (Required)
   */
  value: string;

  /**
   * The label to display next to the radio button
   */
  label?: string;

  /**
   * Whether this radio option is selected
   */
  checked?: boolean;

  /**
   * Whether this radio option is selected by default (uncontrolled)
   */
  defaultChecked?: boolean;

  /**
   * Called when this radio option is selected
   */
  onChange?: (e: React.FormEvent<HTMLInputElement>) => void;
}

const Radio = React.forwardRef(({ id, name, value, label, ...rest }: RadioProps, ref?: React.Ref<HTMLInputElement>) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div css={materialStyledRadio}>
      <input id={inputId} type="radio" name={name} value={value} ref={ref} {...rest} />
      {label && <label htmlFor={inputId}>{label}</label>}
    </div>
  );
});

export default Radio;
