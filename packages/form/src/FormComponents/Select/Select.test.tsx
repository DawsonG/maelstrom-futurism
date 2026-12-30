import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import Select from './Select';

const options = [
  { value: 'draft', label: 'Draft' },
  { label: 'Live', options: [{ value: 'public', label: 'Public' }] },
];

describe('Select', () => {
  test('renders labelled, grouped options and reports changes', () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLSelectElement>();
    render(<Select ref={ref} name="status" label="Status" options={options} onChange={onChange} />);

    const select = screen.getByLabelText<HTMLSelectElement>('Status');
    expect(ref.current).toBe(select);
    expect(select.value).toBe('draft');
    expect(screen.getByRole('group', { name: 'Live' })).toBeTruthy();

    fireEvent.change(select, { target: { value: 'public' } });
    expect(select.value).toBe('public');
    expect(onChange).toHaveBeenCalledOnce();
  });

  test('a placeholder leaves a required field empty until something is chosen', () => {
    render(<Select name="status" label="Status" placeholder="Pick one" options={options} required />);
    const select = screen.getByLabelText<HTMLSelectElement>('Status');
    expect(select.value).toBe('');
    expect(select.checkValidity()).toBe(false);
  });

  test('links its error to the field, in place of the help text', () => {
    render(
      <Select
        name="s"
        label="Status"
        helpText="Help"
        validationState="alert"
        validationMessage="Bad"
        options={options}
      />,
    );
    const select = screen.getByLabelText('Status');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(select.getAttribute('aria-describedby')).toBe(screen.getByText('Bad').id);
    expect(screen.queryByText('Help')).toBeNull();
  });

  test("keeps its own error link alongside the consumer's aria props", () => {
    render(
      <>
        <span id="hint">Hint</span>
        <Select
          name="s"
          label="Status"
          validationState="alert"
          validationMessage="Bad"
          options={options}
          aria-describedby="hint"
          aria-invalid={false}
        />
      </>,
    );
    const select = screen.getByLabelText('Status');
    expect(select.getAttribute('aria-describedby')).toBe(`${screen.getByText('Bad').id} hint`);
    expect(select.getAttribute('aria-invalid')).toBe('true');
  });

  test("uses the consumer's aria props when the field has no message", () => {
    render(<Select name="s" label="Status" options={options} aria-describedby="hint" aria-invalid />);
    const select = screen.getByLabelText('Status');
    expect(select.getAttribute('aria-describedby')).toBe('hint');
    expect(select.getAttribute('aria-invalid')).toBe('true');
  });

  test('works unlabelled in a row, without a name', () => {
    render(<Select size="sm" aria-label="Role for ada" value="draft" onChange={() => {}} options={options} />);
    const select = screen.getByRole('combobox', { name: 'Role for ada' });
    expect(select.hasAttribute('name')).toBe(false);
    expect(select.hasAttribute('size')).toBe(false);
    expect(getComputedStyle(select).height).toBe('2rem');
  });

  test('two fields with the same name get distinct ids', () => {
    render(
      <>
        <Select name="s" label="One" options={options} />
        <Select name="s" label="Two" options={options} />
      </>,
    );
    expect(screen.getByLabelText('One')).not.toBe(screen.getByLabelText('Two'));
  });
});
