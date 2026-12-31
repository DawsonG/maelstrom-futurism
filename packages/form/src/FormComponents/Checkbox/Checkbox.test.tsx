import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { RadioGroup } from '../Radio';
import { Checkbox, CheckboxGroup } from '.';

const options = [
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
];

test('CheckboxGroup calls onChange when uncontrolled', () => {
  const onChange = vi.fn();
  render(<CheckboxGroup name="colors" options={options} defaultValue={['red']} onChange={onChange} />);

  fireEvent.click(screen.getByLabelText('Blue'));
  expect(onChange).toHaveBeenLastCalledWith(['red', 'blue']);
  fireEvent.click(screen.getByLabelText('Red'));
  expect(onChange).toHaveBeenLastCalledWith(['blue']);
});

test('a required CheckboxGroup blocks submitting until something is checked', () => {
  const { container } = render(
    <form>
      <CheckboxGroup name="colors" options={options} required requiredMessage="Pick a colour" />
    </form>,
  );
  const form = container.querySelector('form') as HTMLFormElement;

  expect(form.checkValidity()).toBe(false);
  expect(screen.getByLabelText<HTMLInputElement>('Red').validationMessage).toBe('Pick a colour');
  fireEvent.click(screen.getByLabelText('Blue'));
  expect(form.checkValidity()).toBe(true);
});

test('a required RadioGroup blocks submitting until something is chosen', () => {
  const { container } = render(
    <form>
      <RadioGroup name="size" options={options} required />
    </form>,
  );
  const form = container.querySelector('form') as HTMLFormElement;

  expect(form.checkValidity()).toBe(false);
  fireEvent.click(screen.getByLabelText('Red'));
  expect(form.checkValidity()).toBe(true);
});

test('checkboxes with the same name in two forms keep their own labels', () => {
  render(
    <>
      <Checkbox name="agree" label="Agree" />
      <Checkbox name="agree" label="Agree" />
      <Checkbox name="news" label="News" id="news-box" />
    </>,
  );
  const [first, second] = screen.getAllByLabelText('Agree');
  expect(first).not.toBe(second);
  expect(screen.getByLabelText('News').id).toBe('news-box');
});
