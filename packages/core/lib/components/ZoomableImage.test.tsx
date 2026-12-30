import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { ZoomableImage } from './ZoomableImage';

const isZoomed = () => document.querySelector('dialog') !== null;

describe('ZoomableImage', () => {
  test('is a focusable button named by its alt text', () => {
    render(<ZoomableImage src="cat.png" alt="A cat" />);
    const thumbnail = screen.getByRole('button', { name: 'A cat' });
    thumbnail.focus();
    expect(document.activeElement).toBe(thumbnail);
  });

  test('falls back to a name when the alt text is empty', () => {
    render(<ZoomableImage src="cat.png" alt="" />);
    expect(screen.getByRole('button', { name: 'Zoom image' })).toBeTruthy();
  });

  test.each(['Enter', ' '])('zooms on %j', key => {
    render(<ZoomableImage src="cat.png" alt="A cat" />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'A cat' }), { key });
    expect(isZoomed()).toBe(true);
  });

  test('returns focus to the thumbnail when the zoom closes', () => {
    render(<ZoomableImage src="cat.png" alt="A cat" />);
    const thumbnail = screen.getByRole('button', { name: 'A cat' });
    thumbnail.focus();
    fireEvent.keyDown(thumbnail, { key: 'Enter' });
    const close = screen.getByLabelText<HTMLButtonElement>('Close');
    close.focus();
    fireEvent.click(close);
    expect(isZoomed()).toBe(false);
    expect(document.activeElement).toBe(thumbnail);
  });

  test('ignores other keys', () => {
    render(<ZoomableImage src="cat.png" alt="A cat" />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'A cat' }), { key: 'a' });
    expect(isZoomed()).toBe(false);
  });

  test("calls the consumer's onClick from the keyboard too, so preventDefault keeps it from zooming", () => {
    const onClick = vi.fn(event => event.preventDefault());
    render(<ZoomableImage src="cat.png" alt="A cat" onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'A cat' }), { key: 'Enter' });
    expect(onClick).toHaveBeenCalledOnce();
    expect(isZoomed()).toBe(false);
  });

  test("runs the consumer's onKeyDown first, and lets it keep the key from zooming", () => {
    const onKeyDown = vi.fn(event => event.preventDefault());
    render(<ZoomableImage src="cat.png" alt="A cat" onKeyDown={onKeyDown} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'A cat' }), { key: 'Enter' });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(isZoomed()).toBe(false);
  });
});
