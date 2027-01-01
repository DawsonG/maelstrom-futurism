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

  test('the zoomed image chooses from srcSet for its own size, fetched like the thumbnail', () => {
    render(
      <ZoomableImage
        src="cat-400.jpg"
        srcSet="cat-400.jpg 400w, cat-1600.jpg 1600w"
        sizes="200px"
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        alt="A cat"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'A cat' }));
    const zoomed = document.querySelector('dialog img') as HTMLImageElement;

    expect(zoomed.getAttribute('srcset')).toBe('cat-400.jpg 400w, cat-1600.jpg 1600w');
    expect(zoomed.getAttribute('sizes')).toBe('90vw');
    expect(zoomed.getAttribute('crossorigin')).toBe('anonymous');
    expect(zoomed.getAttribute('referrerpolicy')).toBe('no-referrer');
  });

  test('the zoomed image has no sizes without a srcSet', () => {
    render(<ZoomableImage src="cat.png" sizes="200px" alt="A cat" />);
    fireEvent.click(screen.getByRole('button', { name: 'A cat' }));
    expect(document.querySelector('dialog img')?.hasAttribute('sizes')).toBe(false);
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
