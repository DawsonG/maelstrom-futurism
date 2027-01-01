import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import Card from './Card';

test('Card with href and actions keeps the actions outside the link', () => {
  const onEdit = vi.fn();
  const { container } = render(
    <Card
      href="/chapters/1"
      className="chapter"
      aria-label="Chapter 1"
      actions={
        <button type="button" onClick={onEdit}>
          Edit
        </button>
      }
    >
      Chapter 1
    </Card>,
  );
  const link = screen.getByRole('link', { name: 'Chapter 1' });
  const edit = screen.getByRole('button', { name: 'Edit' });

  expect(link.getAttribute('href')).toBe('/chapters/1');
  expect(link.contains(edit)).toBe(false);
  expect(link.textContent).toBe('Chapter 1');
  expect(container.firstElementChild?.tagName).toBe('DIV');
  expect(container.firstElementChild?.classList).toContain('chapter');

  fireEvent.click(edit);
  expect(onEdit).toHaveBeenCalledOnce();
});

test('Card with only href is still a single link', () => {
  const { container } = render(<Card href="/chapters/1">Chapter 1</Card>);
  expect(container.firstElementChild?.tagName).toBe('A');
});

test('Card without href leaves anchor-only props off its div', () => {
  const { container } = render(
    <Card target="_blank" rel="noreferrer" download="x" id="plain">
      Text
    </Card>,
  );
  const card = container.firstElementChild as HTMLElement;

  expect(card.tagName).toBe('DIV');
  expect(card.id).toBe('plain');
  for (const name of ['target', 'rel', 'download']) expect(card.hasAttribute(name)).toBe(false);
});
