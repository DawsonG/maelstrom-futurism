import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import FormBuilder from './FormBuilder';

test('FormBuilder shows initial values and submits edits', () => {
  const onSubmit = vi.fn();
  render(
    <FormBuilder
      model={[
        { name: 'email', contentType: 'text' },
        { name: 'city', contentType: 'text' },
      ]}
      values={{ email: 'a@example.com' }}
      onSubmit={onSubmit}
    />,
  );

  expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('a@example.com');
  expect(screen.getByLabelText<HTMLInputElement>('City').value).toBe('');

  fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Oslo' } });
  fireEvent.click(screen.getByText('Save'));
  expect(onSubmit).toHaveBeenCalledWith({ email: 'a@example.com', city: 'Oslo' });
});

const model = [
  { name: 'email', contentType: 'text' },
  { name: 'city', contentType: 'text' },
];

test('FormBuilder shows values that arrive later, and keeps edits when the same values are passed again', () => {
  const { rerender } = render(<FormBuilder model={model} />);
  rerender(<FormBuilder model={model} values={{ email: 'a@example.com' }} />);
  expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('a@example.com');

  fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Oslo' } });
  rerender(<FormBuilder model={model} values={{ email: 'a@example.com' }} />);
  expect(screen.getByLabelText<HTMLInputElement>('City').value).toBe('Oslo');
});

test('FormBuilder submits an untouched form, with its own label', () => {
  const onSubmit = vi.fn();
  render(<FormBuilder model={model} onSubmit={onSubmit} submitLabel="Create" />);

  fireEvent.click(screen.getByText('Create'));
  expect(onSubmit).toHaveBeenCalledWith({ email: '', city: '' });
});
