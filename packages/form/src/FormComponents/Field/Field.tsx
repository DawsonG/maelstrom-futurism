import type { AriaAttributes, ReactNode } from 'react';
import { resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';
import { Icon } from '@maelstrom-futurism/icons';

import {
  fullWidthStyle,
  helpText as helpTextCss,
  outsideContainer,
  validationMessage as validationMessageCss,
  type ValidationState,
} from '../Input/styles';
import { chevron, fieldBox } from './styles';

export interface FieldProps {
  /** The label displayed on the field. Leave blank to hide, and pass `aria-label` instead. */
  label?: string;

  /** Help text displayed below the field */
  helpText?: string;

  /** Stretch the field to fill the width of its container */
  fullWidth?: boolean;

  validationState?: ValidationState;

  /** Message displayed below the field when a validationState is set */
  validationMessage?: string;

  /** Style override applied to the outer container. */
  styles?: StyleOverride;

  /** className applied to the outer container */
  className?: string;
}

interface FieldLayoutProps extends FieldProps {
  /** id of the control, which the label and message refer to */
  id: string;

  /** Renders the control. Spread the given attributes onto it. */
  children: (controlProps: Pick<AriaAttributes, 'aria-invalid' | 'aria-describedby'>) => ReactNode;
}

/** The box, label, chevron and message shared by Select and Combobox. */
const Field = ({
  id,
  label,
  helpText,
  fullWidth,
  validationState,
  validationMessage,
  styles,
  className,
  children,
}: FieldLayoutProps): ReactNode => {
  const messageId = `${id}-message`;
  const isValidation = !!(validationState && validationMessage);
  const message = isValidation ? validationMessage : helpText;
  const resolvedStyles = resolveStyles(outsideContainer, styles);

  return (
    <div css={[resolvedStyles.css, fullWidth && fullWidthStyle]} style={resolvedStyles.style} className={className}>
      <div css={fieldBox(validationState)}>
        {children({
          'aria-invalid': validationState === 'alert' || undefined,
          'aria-describedby': message ? messageId : undefined,
        })}
        {label && <label htmlFor={id}>{label}</label>}
        <span css={chevron} aria-hidden="true">
          <Icon icon="AngleDown" size={16} />
        </span>
      </div>
      {message && (
        <span id={messageId} css={isValidation ? validationMessageCss(validationState) : helpTextCss}>
          {message}
        </span>
      )}
    </div>
  );
};

export default Field;
