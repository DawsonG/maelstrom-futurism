import {
  type FocusEventHandler,
  forwardRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Icon } from '@maelstrom-futurism/icons';

import { Field, type FieldProps } from '../Field';
import type { SelectOption } from '../Select';
import { emptyStyle, listbox, optionStyle } from './styles';

export interface ComboboxProps
  extends Omit<
      InputHTMLAttributes<HTMLInputElement>,
      'value' | 'defaultValue' | 'onChange' | 'type' | 'role' | 'children' | keyof FieldProps
    >,
    FieldProps {
  /** A unique (in form) field name (Required). The chosen option's `value` is submitted. */
  name: string;

  options: SelectOption[];

  /** Accessible name for a field without a visible `label` */
  'aria-label'?: string;

  /** The chosen option's value (controlled). An empty string means nothing is chosen. */
  value?: string;

  /** The initially chosen option's value (uncontrolled) */
  defaultValue?: string;

  /** Called with the chosen option's value, or an empty string when cleared */
  onChange?: (value: string) => void;

  onBlur?: FocusEventHandler<HTMLInputElement>;

  placeholder?: string;

  /** Shown when nothing matches the typed text. Default 'No matches'. */
  noMatchesText?: string;

  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
}

const filterOptions = (options: SelectOption[], text: string) => {
  const search = text.trim().toLowerCase();
  return search ? options.filter(option => option.label.toLowerCase().includes(search)) : options;
};

/** The enabled option whose label is exactly the text, ignoring case and surrounding spaces. */
const findExactMatch = (options: SelectOption[], text: string) => {
  const search = text.trim().toLowerCase();
  return search ? options.find(option => !option.disabled && option.label.trim().toLowerCase() === search) : undefined;
};

const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      name,
      options,
      label,
      'aria-label': ariaLabel,
      value,
      defaultValue = '',
      onChange,
      onBlur,
      placeholder,
      noMatchesText = 'No matches',
      helpText,
      fullWidth,
      required,
      disabled,
      autoFocus,
      id,
      validationState,
      validationMessage,
      styles,
      className,
      form,
      onKeyDown,
      onClick,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const listId = `${fieldId}-list`;
    const optionId = (index: number) => `${fieldId}-option-${index}`;

    const [internalValue, setInternalValue] = useState(defaultValue);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    // The text being typed, or null while the field shows the chosen option.
    const [query, setQuery] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    const hiddenRef = useRef<HTMLInputElement>(null);
    const pendingChange = useRef<string | null>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const selectedValue = value ?? internalValue;
    const selectedOption = options.find(option => option.value === selectedValue);
    const matches = filterOptions(options, query ?? '');
    const isUnmatched = !!query?.trim() && !matches.some(option => !option.disabled);

    // biome-ignore lint/correctness/useExhaustiveDependencies: a new `activeIndex` scrolls the newly active option into view.
    useEffect(() => {
      if (isOpen) listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView?.({ block: 'nearest' });
    }, [isOpen, activeIndex]);

    useEffect(() => {
      inputRef.current?.setCustomValidity(isUnmatched ? noMatchesText : '');
    }, [isUnmatched, noMatchesText]);

    // Lets a surrounding form notice the edit, as it would a native field's.
    // Waits for the hidden input to hold the new value, so listeners can read it.
    useEffect(() => {
      const isEdit = pendingChange.current === selectedValue;
      pendingChange.current = null;
      if (isEdit) hiddenRef.current?.dispatchEvent(new Event('change', { bubbles: true }));
    }, [selectedValue]);

    const select = (next: string) => {
      if (next === selectedValue) return;
      pendingChange.current = next;
      setInternalValue(next);
      onChange?.(next);
    };

    const open = () => {
      setIsOpen(true);
      setActiveIndex(matches.findIndex(option => option.value === selectedValue));
    };

    const close = () => {
      setIsOpen(false);
      setActiveIndex(-1);
      setQuery(null);
    };

    const choose = (option: SelectOption) => {
      if (option.disabled) return;
      select(option.value);
      close();
    };

    const moveActive = (step: 1 | -1) => {
      const start = activeIndex === -1 && step === -1 ? 0 : activeIndex;
      for (let offset = 1; offset <= matches.length; offset += 1) {
        const index = (start + step * offset + matches.length * 2) % matches.length;
        if (!matches[index].disabled) {
          setActiveIndex(index);
          return;
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowUp':
          event.preventDefault();
          if (!isOpen) open();
          // Opening starts from the chosen option, if there is one.
          if (isOpen || !selectedOption) moveActive(event.key === 'ArrowDown' ? 1 : -1);
          break;
        case 'Enter':
          if (isOpen && matches[activeIndex]) {
            event.preventDefault();
            choose(matches[activeIndex]);
          } else if (query?.trim() === '') {
            // Enter can submit the form without a blur, so clear the choice now.
            select('');
            close();
          }
          break;
        case 'Escape':
          if (isOpen) {
            // Keeps an enclosing modal dialog from closing on the same key press.
            event.preventDefault();
            close();
          }
          break;
        default:
      }
    };

    const handleTyping = (text: string) => {
      setQuery(text);
      setIsOpen(true);
      if (!text.trim()) {
        setActiveIndex(-1);
        return;
      }
      const filtered = filterOptions(options, text);
      const exactMatch = findExactMatch(options, text);
      setActiveIndex(exactMatch ? filtered.indexOf(exactMatch) : filtered.findIndex(option => !option.disabled));
    };

    const handleBlur: FocusEventHandler<HTMLInputElement> = event => {
      const exactMatch = findExactMatch(options, query ?? '');
      if (exactMatch) select(exactMatch.value);
      else if (query?.trim() === '') select('');
      close();
      onBlur?.(event);
    };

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
          <>
            <input ref={hiddenRef} type="hidden" name={name} value={selectedValue} disabled={disabled} form={form} />
            <input
              {...rest}
              aria-describedby={
                [controlProps['aria-describedby'], ariaDescribedBy].filter(Boolean).join(' ') || undefined
              }
              aria-invalid={controlProps['aria-invalid'] ?? ariaInvalid}
              ref={inputRef}
              id={fieldId}
              type="text"
              role="combobox"
              autoComplete="off"
              aria-label={label ? undefined : ariaLabel}
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listId : undefined}
              aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
              placeholder={placeholder}
              required={required}
              disabled={disabled}
              // biome-ignore lint/a11y/noAutofocus: only when the consumer asks for it with the `autoFocus` prop.
              autoFocus={autoFocus}
              value={query ?? selectedOption?.label ?? ''}
              onChange={event => handleTyping(event.target.value)}
              onClick={(event: MouseEvent<HTMLInputElement>) => {
                onClick?.(event);
                if (!event.defaultPrevented && !isOpen) open();
              }}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
            />
            {isOpen && (
              <ul
                ref={listRef}
                id={listId}
                // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the ARIA combobox pattern; focus stays in the input.
                role="listbox"
                aria-label={label ?? ariaLabel}
                css={listbox}
                // Keeps focus in the text field while the list is clicked or scrolled.
                onMouseDown={event => event.preventDefault()}
              >
                {matches.map((option, index) => (
                  // biome-ignore lint/a11y/useFocusableInteractive lint/a11y/useKeyWithClickEvents: options are reached through the input's arrow keys and `aria-activedescendant`.
                  <li
                    key={option.value}
                    id={optionId(index)}
                    // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the ARIA combobox pattern; focus stays in the input.
                    role="option"
                    aria-selected={option.value === selectedValue}
                    aria-disabled={option.disabled || undefined}
                    data-active={index === activeIndex}
                    css={optionStyle}
                    // Unlike `mouseenter`, doesn't fire when the list scrolls under a resting pointer.
                    onMouseMove={() => {
                      if (!option.disabled) setActiveIndex(index);
                    }}
                    onClick={() => choose(option)}
                  >
                    {option.label}
                    {option.value === selectedValue && <Icon icon="Check" size={16} aria-hidden="true" />}
                  </li>
                ))}
                {matches.length === 0 && (
                  <li role="presentation" css={emptyStyle}>
                    {noMatchesText}
                  </li>
                )}
              </ul>
            )}
          </>
        )}
      </Field>
    );
  },
);

export default Combobox;
