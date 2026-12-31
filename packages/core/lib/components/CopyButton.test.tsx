import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import CopyButton from './CopyButton';

let writeText: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers();
  writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const click = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
const bubble = () => screen.getByRole('status');

test('CopyButton shows a failure and reports it when the browser rejects the copy', async () => {
  const error = new Error('denied');
  writeText.mockRejectedValue(error);
  const onCopyError = vi.fn();
  render(
    <CopyButton text="secret" onCopyError={onCopyError}>
      Copy
    </CopyButton>,
  );

  await click('Copy');
  expect(bubble().textContent).toBe('Copy failed');
  expect(onCopyError).toHaveBeenCalledWith(error);
});

test('CopyButton fails instead of throwing where the clipboard is unavailable', async () => {
  vi.stubGlobal('navigator', {});
  const onCopyError = vi.fn();
  render(
    <CopyButton text="secret" failedMessage="Use https" onCopyError={onCopyError}>
      Copy
    </CopyButton>,
  );

  await click('Copy');
  expect(bubble().textContent).toBe('Use https');
  expect(onCopyError).toHaveBeenCalledOnce();
});

test('CopyButton fails rather than copying its own label when targetId matches nothing', async () => {
  const onCopyError = vi.fn();
  render(
    <CopyButton targetId="missing" onCopyError={onCopyError}>
      Copy
    </CopyButton>,
  );

  await click('Copy');
  expect(writeText).not.toHaveBeenCalled();
  expect(bubble().textContent).toBe('Copy failed');
  expect(String(onCopyError.mock.calls[0][0])).toContain('"missing"');
});

test('CopyButton copies the target and restarts the timer on each click', async () => {
  render(
    <>
      <code id="snippet">npm i maelstrom-futurism</code>
      <CopyButton targetId="snippet" displayDuration={1000}>
        Copy
      </CopyButton>
    </>,
  );
  // The bubble is hidden with `visibility`, which role queries skip.
  const isShown = () => screen.queryByRole('status') !== null;
  expect(isShown()).toBe(false);

  await click('Copy');
  expect(writeText).toHaveBeenCalledWith('npm i maelstrom-futurism');
  expect(bubble().textContent).toBe('Copied!');

  act(() => vi.advanceTimersByTime(800));
  await click('Copy');
  act(() => vi.advanceTimersByTime(800));
  expect(isShown()).toBe(true);

  act(() => vi.advanceTimersByTime(300));
  expect(isShown()).toBe(false);
});
