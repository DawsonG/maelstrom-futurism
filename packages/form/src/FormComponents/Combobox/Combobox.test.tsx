import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import Combobox, { type ComboboxProps } from './Combobox';

const options = [
  { value: 'no', label: 'Norway' },
  { value: 'nz', label: 'New Zealand' },
  { value: 'nl', label: 'Netherlands', disabled: true },
  { value: 'pe', label: 'Peru' },
];

const setup = (props: Partial<ComboboxProps> = {}) => {
  const onChange = vi.fn();
  const { container } = render(
    <form>
      <Combobox name="country" label="Country" options={options} onChange={onChange} {...props} />
    </form>,
  );
  const form = container.querySelector('form') as HTMLFormElement;
  return {
    onChange,
    form,
    input: screen.getByRole<HTMLInputElement>('combobox', { name: 'Country' }),
    submitted: () => new FormData(form).get('country'),
  };
};
const type = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });
const press = (input: HTMLElement, key: string) => fireEvent.keyDown(input, { key });
const labels = () => screen.queryAllByRole('option').map(option => option.textContent);
const active = (input: HTMLElement) =>
  document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent;

describe('Combobox', () => {
  test('filters as you type and chooses the active match with Enter', () => {
    const { input, onChange, submitted } = setup();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    type(input, 'ne');
    expect(labels()).toEqual(['New Zealand', 'Netherlands']);
    expect(active(input)).toBe('New Zealand');

    press(input, 'Enter');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('nz');
    expect(input.value).toBe('New Zealand');
    expect(submitted()).toBe('nz');
    expect(labels()).toEqual([]);
  });

  test('arrow keys open the list, skip disabled options and wrap', () => {
    const { input } = setup();
    press(input, 'ArrowDown');
    expect(active(input)).toBe('Norway');
    press(input, 'ArrowDown');
    press(input, 'ArrowDown');
    expect(active(input)).toBe('Peru');
    press(input, 'ArrowDown');
    expect(active(input)).toBe('Norway');
    press(input, 'ArrowUp');
    expect(active(input)).toBe('Peru');
  });

  test('opening by keyboard starts from the chosen option, or the end for ArrowUp', () => {
    const { input } = setup({ defaultValue: 'nz' });
    press(input, 'ArrowDown');
    expect(active(input)).toBe('New Zealand');
    press(input, 'Escape');
    type(input, '');
    fireEvent.blur(input);
    press(input, 'ArrowUp');
    expect(active(input)).toBe('Peru');
  });

  test('clicking chooses an enabled option only, and tells the form', () => {
    const { input, onChange, form } = setup();
    const changed = vi.fn();
    form.addEventListener('change', changed);

    fireEvent.click(input);
    fireEvent.click(screen.getByText('Netherlands'));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Peru'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('pe');
    expect(changed).toHaveBeenCalled();
  });

  test('Escape and blur restore the chosen label', () => {
    const { input, onChange, submitted } = setup({ defaultValue: 'pe' });
    type(input, 'zzz');
    expect(screen.getByText('No matches')).toBeTruthy();
    // The first Escape is handled here; the next is left for a surrounding modal.
    expect(press(input, 'Escape')).toBe(false);
    expect(input.value).toBe('Peru');
    expect(press(input, 'Escape')).toBe(true);

    type(input, 'nor');
    fireEvent.blur(input);
    expect(input.value).toBe('Peru');
    expect(submitted()).toBe('pe');
    expect(onChange).not.toHaveBeenCalled();
  });

  test('typing an exact label, in any case, and leaving the field chooses that option', () => {
    const { input, onChange, submitted } = setup({ defaultValue: 'pe' });
    type(input, '  norway ');
    fireEvent.blur(input);
    expect(input.value).toBe('Norway');
    expect(submitted()).toBe('no');
    expect(onChange).toHaveBeenCalledWith('no');
  });

  test('a disabled option is not chosen by typing its label', () => {
    const { input, submitted } = setup({ defaultValue: 'pe' });
    type(input, 'Netherlands');
    fireEvent.blur(input);
    expect(input.value).toBe('Peru');
    expect(submitted()).toBe('pe');
  });

  test('an exact label is highlighted ahead of earlier partial matches, and Enter chooses it', () => {
    const { input, submitted } = setup({
      options: [
        { value: 'pie', label: 'Apple pie' },
        { value: 'apple', label: 'Apple' },
      ],
    });
    type(input, 'apple');
    expect(active(input)).toBe('Apple');
    press(input, 'Enter');
    expect(submitted()).toBe('apple');
  });

  test('emptying the text clears the choice', () => {
    const { input, onChange, submitted } = setup({ defaultValue: 'pe', required: true });
    type(input, '');
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('');
    expect(submitted()).toBe('');
    expect(input.checkValidity()).toBe(false);
  });

  test('Enter clears an emptied field before the form submits', () => {
    const { input, onChange, submitted } = setup({ defaultValue: 'pe' });
    type(input, '');
    // Not prevented, so the browser goes on to submit the form.
    expect(press(input, 'Enter')).toBe(true);
    expect(submitted()).toBe('');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('');
  });

  test('text that matches nothing is invalid until it is resolved', () => {
    const { input } = setup({ required: true });
    type(input, 'zzz');
    expect(input.checkValidity()).toBe(false);
    expect(input.validationMessage).toBe('No matches');

    type(input, 'per');
    press(input, 'Enter');
    expect(input.checkValidity()).toBe(true);

    type(input, 'zzz');
    fireEvent.blur(input);
    expect(input.checkValidity()).toBe(true);
  });

  test.each([
    ['uncontrolled', () => <Combobox name="country" label="Country" options={options} />],
    [
      'controlled',
      () => {
        const [value, setValue] = useState('');
        return <Combobox name="country" label="Country" options={options} value={value} onChange={setValue} />;
      },
    ],
  ])('%s: change listeners on the form read the new value', (_, Field) => {
    const { container } = render(
      <form>
        <Field />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const seen: unknown[] = [];
    form.addEventListener('change', () => seen.push(new FormData(form).get('country')));

    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Peru'));
    expect(seen).toEqual(['pe']);
  });

  test('the pointer moves the active option only when it moves itself', () => {
    const { input } = setup();
    fireEvent.click(input);
    press(input, 'ArrowDown');
    fireEvent.mouseEnter(screen.getByText('Peru'));
    expect(active(input)).toBe('Norway');
    fireEvent.mouseMove(screen.getByText('Peru'));
    expect(active(input)).toBe('Peru');
  });

  test('controlled: shows what the owner passes', () => {
    const { input } = setup({ value: 'no' });
    type(input, 'per');
    press(input, 'Enter');
    expect(input.value).toBe('Norway');
  });

  test('handles an empty option list', () => {
    const { input } = setup({ options: [] });
    press(input, 'ArrowDown');
    press(input, 'Enter');
    expect(screen.getByText('No matches')).toBeTruthy();
  });
});

test('Combobox passes other attributes to its text field and keeps its message link', () => {
  render(
    <>
      <span id="hint">Pick one</span>
      <Combobox
        name="fruit"
        label="Fruit"
        options={[]}
        helpText="Help"
        data-testid="fruit-field"
        aria-describedby="hint"
        form="other-form"
      />
    </>,
  );
  const field = screen.getByTestId('fruit-field');

  expect(field.getAttribute('role')).toBe('combobox');
  expect(field.getAttribute('aria-describedby')?.split(' ')).toContain('hint');
  expect(field.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
  expect(document.querySelector('input[type="hidden"]')?.getAttribute('form')).toBe('other-form');
});

test("Combobox runs the consumer's onKeyDown first, and skips its own when prevented", () => {
  render(
    <Combobox
      name="fruit"
      label="Fruit"
      options={[{ value: 'apple', label: 'Apple' }]}
      onKeyDown={event => event.preventDefault()}
    />,
  );
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
  expect(screen.queryByRole('listbox')).toBeNull();
});
