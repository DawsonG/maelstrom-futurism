import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Input } from '.';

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
