import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Input, TextArea } from '.';
import { applyMask } from './validation';

test('password toggle shows and hides the password with an icon button', () => {
  render(<Input name="pw" label="Password" type="password" />);
  const input = screen.getByLabelText<HTMLInputElement>('Password');
  const toggle = screen.getByRole('button', { name: 'Show password' });
  expect(toggle.querySelector('svg')).toBeTruthy();
  expect(input.type).toBe('password');

  fireEvent.click(toggle);
  expect(input.type).toBe('text');
  expect(screen.getByRole('button', { name: 'Hide password' }).querySelector('svg')).toBeTruthy();
});

describe('applyMask', () => {
  const mask = '+1 (000) 000-0000';

  test('keeps the digits in the mask out of what was typed', () => {
    let value = '';
    for (const digit of '555') value = applyMask(value + digit, mask);
    expect(value).toBe('+1 (555');
  });

  test.each([
    ['5155551234', mask, '+1 (515) 555-1234'],
    ['+15551234567', mask, '+1 (555) 123-4567'],
    ['+1 (', mask, ''],
    ['+1 (55', mask, '+1 (55'],
    ['5551234567', '(000) 000-0000', '(555) 123-4567'],
  ])('%s against %s', (raw, pattern, expected) => {
    expect(applyMask(raw, pattern)).toBe(expected);
  });
});

test('Input multiline keeps helpText, className, styles, variant and ref', () => {
  const ref = createRef<HTMLInputElement>();
  const { container } = render(
    <Input
      ref={ref}
      name="bio"
      label="Bio"
      type="text"
      multiline
      variant="material"
      helpText="A few words"
      className="bio-field"
      styles={{ color: 'red' }}
    />,
  );
  const textarea = screen.getByLabelText('Bio');

  expect(ref.current).toBe(textarea);
  expect(screen.getByText('A few words')).toBeTruthy();
  expect(container.querySelector('.bio-field')?.getAttribute('style')).toContain('color: red');
});

test('forwardedRef is set and not written to the DOM', () => {
  const forwardedRef = createRef<HTMLInputElement>();
  render(<Input name="a" label="A" type="text" forwardedRef={forwardedRef} />);
  const input = screen.getByLabelText('A');

  expect(forwardedRef.current).toBe(input);
  expect(input.hasAttribute('forwardedref')).toBe(false);
});

test('inputs sharing a name get their own ids, and an explicit id keeps its label', () => {
  render(
    <>
      <Input name="email" label="Email" type="email" />
      <Input name="email" label="Email" type="email" />
      <Input name="phone" label="Phone" type="tel" id="phone-field" />
    </>,
  );
  const [first, second] = screen.getAllByLabelText('Email');
  expect(first.id).not.toBe(second.id);
  expect(screen.getByLabelText('Phone').id).toBe('phone-field');
});

const errorMessages = { valueMissing: 'Enter a name' };

test('Input re-checks its validity when its value is set from code', () => {
  const { rerender } = render(
    <Input name="a" label="A" type="text" required errorMessages={errorMessages} value="" onChange={() => {}} />,
  );
  const input = screen.getByLabelText<HTMLInputElement>('A');
  expect(input.validationMessage).toBe('Enter a name');

  rerender(
    <Input name="a" label="A" type="text" required errorMessages={errorMessages} value="Ada" onChange={() => {}} />,
  );
  expect(input.validity.valid).toBe(true);
});

test('Input re-checks its validity and clear button after the form is reset', async () => {
  const { container } = render(
    <form>
      <Input name="a" label="A" type="text" required clearable errorMessages={errorMessages} />
    </form>,
  );
  const input = screen.getByLabelText<HTMLInputElement>('A');
  fireEvent.change(input, { target: { value: 'Ada' } });
  expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy();
  fireEvent.change(input, { target: { value: '' } });
  expect(input.validationMessage).toBe('Enter a name');

  fireEvent.change(input, { target: { value: 'Ada' } });
  await act(async () => {
    (container.querySelector('form') as HTMLFormElement).reset();
    await new Promise(resolve => setTimeout(resolve));
  });
  expect(input.value).toBe('');
  expect(input.validationMessage).toBe('Enter a name');
  expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
});

test('TextArea autosize grows while uncontrolled', () => {
  const scrollHeight = vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockImplementation(function (
    this: HTMLTextAreaElement,
  ) {
    return this.value.length * 10;
  });
  render(<TextArea name="notes" label="Notes" autosize />);
  const textarea = screen.getByLabelText<HTMLTextAreaElement>('Notes');

  fireEvent.change(textarea, { target: { value: 'abc' } });
  expect(textarea.style.height).toBe('30px');
  scrollHeight.mockRestore();
});

test('TextArea forwards its ref and shows helpText', () => {
  const ref = createRef<HTMLTextAreaElement>();
  render(<TextArea ref={ref} name="notes" label="Notes" helpText="Optional" />);
  expect(ref.current).toBe(screen.getByLabelText('Notes'));
  expect(screen.getByText('Optional')).toBeTruthy();
});
