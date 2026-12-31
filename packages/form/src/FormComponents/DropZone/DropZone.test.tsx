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

test('DropZone applies accept and maxSize to files chosen in the picker', () => {
  const onChange = vi.fn();
  const onError = vi.fn();
  const { container } = render(
    <DropZone name="f" multiple accept="text/csv" maxSize={5} onChange={onChange} onError={onError} />,
  );
  const input = container.querySelector('input') as HTMLInputElement;

  const chosen = file('a.csv', 'text/csv');
  const large = new File(['too large'], 'b.csv', { type: 'text/csv' });
  fireEvent.change(input, { target: { files: [chosen, file('export.txt', 'text/plain'), large] } });

  expect(onChange).toHaveBeenCalledExactlyOnceWith([chosen]);
  expect(onError.mock.calls.map(([message]) => message)).toEqual([
    '"export.txt" is not an accepted file type',
    expect.stringContaining('"b.csv" exceeds'),
  ]);
});

test('DropZone without multiple previews only the file it keeps', () => {
  const createObjectURL = vi.spyOn(URL, 'createObjectURL');
  const onChange = vi.fn();
  render(<DropZone name="f" onChange={onChange} />);

  const first = file('a.png', 'image/png');
  fireEvent.drop(screen.getByText(/Drag & drop/), { dataTransfer: { files: [first, file('b.png', 'image/png')] } });

  expect(onChange).toHaveBeenCalledExactlyOnceWith([first]);
  expect(createObjectURL).toHaveBeenCalledOnce();
  createObjectURL.mockRestore();
});

test('DropZone stays active while a drag moves over its own elements', () => {
  const { container } = render(<DropZone name="f" />);
  const zone = screen.getByText(/Drag & drop/).parentElement as HTMLElement;
  const input = container.querySelector('input') as HTMLInputElement;

  fireEvent.dragEnter(zone);
  fireEvent.dragEnter(input);
  fireEvent.dragLeave(zone);
  expect(screen.getByText('Drop files here')).toBeTruthy();

  fireEvent.dragLeave(input);
  expect(screen.queryByText('Drop files here')).toBeNull();
});

test('DropZone puts the chosen files in its file input, so the form submits them', () => {
  class FakeDataTransfer {
    list: File[] = [];
    items = { add: (added: File) => this.list.push(added) };
    get files() {
      return this.list;
    }
  }
  const { container } = render(<DropZone name="f" multiple required />);
  const input = container.querySelector('input') as HTMLInputElement;
  const assigned: unknown[] = [];
  Object.defineProperty(input, 'files', { set: value => assigned.push(value), get: () => assigned.at(-1) });
  vi.stubGlobal('DataTransfer', FakeDataTransfer);

  const first = file('a.txt', 'text/plain');
  const second = file('b.txt', 'text/plain');
  fireEvent.drop(screen.getByText(/Drag & drop/), { dataTransfer: { files: [first] } });
  fireEvent.drop(screen.getByText(/Drag & drop/), { dataTransfer: { files: [second] } });

  expect(assigned.at(-1)).toEqual([first, second]);
  expect(input.required).toBe(true);
  vi.unstubAllGlobals();
});
