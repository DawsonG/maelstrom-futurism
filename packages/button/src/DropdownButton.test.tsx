import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import DropdownButton from './DropdownButton';

const setup = () => {
  const onEdit = vi.fn();
  render(
    <DropdownButton
      items={[
        { label: 'Edit', onClick: onEdit },
        { label: 'Copy', onClick: () => {} },
        { label: 'Delete', onClick: () => {} },
      ]}
    >
      Actions
    </DropdownButton>,
  );
  return { trigger: screen.getByRole('button', { name: /Actions/ }), onEdit };
};
const focused = () => document.activeElement?.textContent;

describe('DropdownButton', () => {
  test('exposes a menu and its expanded state', () => {
    const { trigger } = setup();
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menu').id).toBe(trigger.getAttribute('aria-controls'));
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(focused()).toBe('Edit');
  });

  test('moves between items with the keyboard and wraps', () => {
    const { trigger } = setup();
    fireEvent.click(trigger);
    const menu = screen.getByRole('menu');

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(focused()).toBe('Copy');
    fireEvent.keyDown(menu, { key: 'End' });
    expect(focused()).toBe('Delete');
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(focused()).toBe('Edit');
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(focused()).toBe('Delete');
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(focused()).toBe('Edit');
  });

  test('opens on the last item with ArrowUp from the trigger', () => {
    const { trigger } = setup();
    fireEvent.keyDown(trigger, { key: 'ArrowUp' });
    expect(focused()).toBe('Delete');
  });

  test("runs the consumer's onKeyDown and keeps its own arrow keys", () => {
    const onKeyDown = vi.fn();
    render(
      <DropdownButton items={[{ label: 'Edit', onClick: () => {} }]} onKeyDown={onKeyDown}>
        More
      </DropdownButton>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: /More/ }), { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeNull();
  });

  test('stays closed when the consumer prevents the arrow key', () => {
    render(
      <DropdownButton items={[{ label: 'Edit', onClick: () => {} }]} onKeyDown={event => event.preventDefault()}>
        More
      </DropdownButton>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: /More/ }), { key: 'ArrowDown' });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  test('returns focus to the trigger on Escape and after choosing an item', () => {
    const { trigger, onEdit } = setup();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  test('lets a chosen item move focus elsewhere', () => {
    render(
      <>
        <input aria-label="Name" />
        <DropdownButton items={[{ label: 'Rename', onClick: () => screen.getByLabelText('Name').focus() }]}>
          More
        </DropdownButton>
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: /More/ }));
    fireEvent.click(screen.getByText('Rename'));
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
  });
});
