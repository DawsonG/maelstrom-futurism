import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { OtpInput } from '.';

const cell = (n: number) => screen.getByLabelText<HTMLInputElement>(`Digit ${n} of 4`);

test('typing into a filled cell replaces its digit', () => {
  const onChange = vi.fn();
  render(<OtpInput name="code" length={4} defaultValue="3" onChange={onChange} />);

  expect(cell(1).maxLength).toBe(-1);
  fireEvent.change(cell(1), { target: { value: '35' } });
  expect(cell(1).value).toBe('5');
  expect(document.activeElement).toBe(cell(2));

  fireEvent.change(cell(2), { target: { value: '7' } });
  fireEvent.change(cell(2), { target: { value: '27' } });
  expect(cell(2).value).toBe('2');
});

test('a whole code autofilled into the first cell fills every cell', () => {
  const onComplete = vi.fn();
  render(<OtpInput name="code" length={4} onComplete={onComplete} />);

  fireEvent.change(cell(1), { target: { value: '1234' } });
  expect([1, 2, 3, 4].map(n => cell(n).value)).toEqual(['1', '2', '3', '4']);
  expect(onComplete).toHaveBeenCalledWith('1234');
});
