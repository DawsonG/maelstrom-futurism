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
