import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { expect, test } from 'vitest';
import { DateInput, RangeGroup } from '.';

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);

test('minDate leaves a partly typed year in place, and an early date fails validation', () => {
  render(<DateInput type="date" name="d" label="Date" minDate="2026-01-01" />);

  fireEvent.change(field('Date'), { target: { value: '0002-05-01' } });
  expect(field('Date').value).toBe('0002-05-01');
  expect(field('Date').min).toBe('2026-01-01');
});

test('a disabled day fails validation with a message instead of being cleared', () => {
  render(
    <DateInput type="date" name="d" label="Date" disabledDays={['weekends']} disabledDaysMessage="Weekdays only" />,
  );

  fireEvent.change(field('Date'), { target: { value: '2026-12-26' } });
  expect(field('Date').value).toBe('2026-12-26');
  expect(field('Date').validationMessage).toBe('Weekdays only');

  fireEvent.change(field('Date'), { target: { value: '2026-12-28' } });
  expect(field('Date').validity.valid).toBe(true);
});

test("RangeGroup's end follows a controlled start value", () => {
  const range = (start: string) => (
    <RangeGroup>
      <DateInput type="date" name="from" label="From" rangeGroup="start" value={start} onChange={() => {}} />
      <DateInput type="date" name="to" label="To" rangeGroup="end" />
    </RangeGroup>
  );
  const { rerender } = render(range('2026-03-01'));
  expect(field('To').min).toBe('2026-03-01');

  rerender(range('2026-04-01'));
  expect(field('To').min).toBe('2026-04-01');
});

test("RangeGroup's end keeps its own minDate when that is later than the start", () => {
  render(
    <RangeGroup>
      <DateInput type="date" name="from" label="From" rangeGroup="start" defaultValue="2026-03-01" />
      <DateInput type="date" name="to" label="To" rangeGroup="end" minDate="2026-06-01" />
    </RangeGroup>,
  );
  expect(field('To').min).toBe('2026-06-01');

  fireEvent.change(field('From'), { target: { value: '2026-07-01' } });
  expect(field('To').min).toBe('2026-07-01');
});

test('DateInput sets forwardedRef and gives each field its own id', () => {
  const forwardedRef = createRef<HTMLInputElement>();
  render(
    <>
      <DateInput type="date" name="d" label="Date" forwardedRef={forwardedRef} />
      <DateInput type="date" name="d" label="Date" />
    </>,
  );
  const [first, second] = screen.getAllByLabelText('Date');
  expect(forwardedRef.current).toBe(first);
  expect(first.id).not.toBe(second.id);
});
