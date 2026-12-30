import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import DropZone from './DropZone';
import { isAccepted } from './accept';

beforeAll(() => {
  URL.createObjectURL = () => 'blob:x';
  URL.revokeObjectURL = () => {};
});

const file = (name: string, type: string) => new File(['x'], name, { type });

describe('isAccepted', () => {
  test.each([
    ['photo.png', 'image/png', 'image/*', true],
    ['photo.PNG', '', '.png, .jpg', true],
    ['notes.txt', 'text/plain', 'image/*', false],
    ['doc.pdf', 'application/pdf', 'application/pdf', true],
    ['data.csv', 'application/vnd.ms-excel', 'text/csv', true],
    ['book.xls', 'application/vnd.ms-excel', 'text/csv', false],
    ['notes.md', '', 'text/markdown', true],
    ['photo.heic', '', 'image/*', true],
    ['archive.zip', '', '.png, .jpg', false],
    ['anything', '', '*/*', true],
    ['anything.zip', 'application/zip', undefined, true],
  ])('%s (%s) against %s', (name, type, accept, expected) => {
    expect(isAccepted(file(name, type), accept)).toBe(expected);
  });
});

test('DropZone rejects dropped files that do not match accept, keeping the rest', () => {
  const onChange = vi.fn();
  const onError = vi.fn();
  render(<DropZone name="f" multiple accept="image/*" onChange={onChange} onError={onError} />);

  const good = file('a.png', 'image/png');
  fireEvent.drop(screen.getByText(/Drag & drop/), { dataTransfer: { files: [good, file('b.txt', 'text/plain')] } });

  expect(onChange).toHaveBeenCalledWith([good]);
  expect(onError).toHaveBeenCalledWith('"b.txt" is not an accepted file type');
  expect(screen.getByText('"b.txt" is not an accepted file type')).toBeTruthy();
});

test('DropZone leaves files chosen in the picker to the browser, but still checks their size', () => {
  const onChange = vi.fn();
  const onError = vi.fn();
  const { container } = render(
    <DropZone name="f" multiple accept="text/csv" maxSize={5} onChange={onChange} onError={onError} />,
  );
  const input = container.querySelector('input') as HTMLInputElement;

  const chosen = file('export.txt', 'text/plain');
  const large = new File(['too large'], 'b.csv', { type: 'text/csv' });
  fireEvent.change(input, { target: { files: [chosen, large] } });

  expect(onChange).toHaveBeenCalledExactlyOnceWith([chosen]);
  expect(onError).toHaveBeenCalledOnce();
  expect(onError.mock.calls[0][0]).toContain('"b.csv" exceeds');
});
