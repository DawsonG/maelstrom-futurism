import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import Tooltip from './Tooltip';

const isVisible = () => getComputedStyle(screen.getByText('Details')).visibility === 'visible';

describe('Tooltip', () => {
  test('click trigger opens, toggles, and closes on an outside click', () => {
    render(
      <Tooltip trigger="click" content="Details">
        <button type="button">Info</button>
      </Tooltip>,
    );
    const trigger = screen.getByText('Info');
    expect(isVisible()).toBe(false);

    fireEvent.click(trigger);
    expect(isVisible()).toBe(true);

    fireEvent.click(trigger);
    expect(isVisible()).toBe(false);

    fireEvent.click(trigger);
    fireEvent.click(document.body);
    expect(isVisible()).toBe(false);
  });

  test('hover trigger also opens on keyboard focus and closes on Escape', () => {
    render(
      <Tooltip content="Details">
        <button type="button">Info</button>
      </Tooltip>,
    );
    const trigger = screen.getByText('Info');

    fireEvent.focus(trigger);
    expect(isVisible()).toBe(true);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(isVisible()).toBe(false);

    fireEvent.focus(trigger);
    fireEvent.blur(trigger);
    expect(isVisible()).toBe(false);
  });

  test('hover trigger stays open when the mouse leaves while its trigger has keyboard focus', () => {
    render(
      <>
        <button type="button">Before</button>
        <Tooltip content="Details">
          <button type="button">Info</button>
        </Tooltip>
      </>,
    );
    const trigger = screen.getByText('Info');

    screen.getByText('Before').focus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'Tab' });
    act(() => trigger.focus());
    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);
    expect(isVisible()).toBe(true);

    act(() => trigger.blur());
    expect(isVisible()).toBe(false);
  });

  test('hover trigger closes when the mouse leaves a trigger it focused with a click', () => {
    render(
      <Tooltip content="Details">
        <button type="button">Info</button>
      </Tooltip>,
    );
    const trigger = screen.getByText('Info');

    fireEvent.mouseEnter(trigger);
    fireEvent.mouseDown(trigger);
    act(() => trigger.focus());
    fireEvent.mouseLeave(trigger);
    expect(isVisible()).toBe(false);
  });

  test('describes the trigger element', () => {
    render(
      <Tooltip content="Details">
        <button type="button" aria-describedby="other">
          Info
        </button>
      </Tooltip>,
    );
    const tooltip = screen.getByText('Details');
    expect(tooltip.getAttribute('role')).toBe('tooltip');
    expect(screen.getByText('Info').getAttribute('aria-describedby')).toBe(`other ${tooltip.id}`);
  });

  test('describes plain text through a wrapper', () => {
    render(<Tooltip content="Details">Info</Tooltip>);
    expect(screen.getByText('Info').getAttribute('aria-describedby')).toBe(screen.getByText('Details').id);
  });
});
