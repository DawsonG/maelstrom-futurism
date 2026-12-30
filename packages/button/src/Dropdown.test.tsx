import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Dropdown } from './Dropdown';

const pressEscape = () => {
  const event = createEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
  fireEvent(document.activeElement ?? document.body, event);
  return event;
};

describe('Dropdown', () => {
  test('closes on Escape and claims the key press, so an enclosing modal stays open', () => {
    render(<Dropdown trigger="Menu">Item</Dropdown>);
    const trigger = screen.getByRole('button', { name: 'Menu' });
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.queryByText('Item')).not.toBeNull();

    const event = pressEscape();
    expect(screen.queryByText('Item')).toBeNull();
    expect(event.defaultPrevented).toBe(true);
  });

  test('leaves Escape alone while closed', () => {
    render(<Dropdown trigger="Menu">Item</Dropdown>);
    screen.getByRole('button', { name: 'Menu' }).focus();
    expect(pressEscape().defaultPrevented).toBe(false);
  });
});
