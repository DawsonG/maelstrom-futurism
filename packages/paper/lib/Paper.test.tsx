import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { Paper, PaperDirection, PaperVariant } from '.';
import styles from './styles.module.scss';

const PREFS_KEY = 'mf-paper-prefs';

const pressed = (group: HTMLElement) =>
  within(group)
    .getAllByRole('button')
    .filter(button => button.getAttribute('aria-pressed') === 'true')
    .map(button => button.getAttribute('aria-label') ?? button.textContent);

afterEach(() => {
  localStorage.clear();
});

describe('Paper reading preferences', () => {
  test('falls back to the defaults for saved values it does not know', () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ font: 'comic', spacing: 'huge', size: 'big' }));
    render(<Paper showReadabilityControls>Text</Paper>);

    expect(pressed(screen.getByRole('group'))).toEqual(['Serif', 'Normal line spacing']);
    expect(screen.getByText('18px')).toBeTruthy();
  });

  test('keeps a saved size within the range the controls allow', () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ size: 100 }));
    render(<Paper showReadabilityControls>Text</Paper>);

    expect(screen.getByText('28px')).toBeTruthy();
  });

  test.each([{ showReadabilityControls: false }, { showReadabilityControls: true }])(
    'does not save preferences just by mounting (controls shown: $showReadabilityControls)',
    ({ showReadabilityControls }) => {
      render(<Paper showReadabilityControls={showReadabilityControls}>Text</Paper>);

      expect(localStorage.getItem(PREFS_KEY)).toBeNull();
    },
  );

  test('saves a preference the reader changes', () => {
    render(<Paper showReadabilityControls>Text</Paper>);
    fireEvent.click(screen.getByRole('button', { name: 'Sans' }));

    expect(JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}')).toEqual({ font: 'sans', size: 18, spacing: 'normal' });
  });

  test('a change in one Paper shows in the others', () => {
    render(
      <>
        <Paper showReadabilityControls>First</Paper>
        <Paper showReadabilityControls>Second</Paper>
      </>,
    );
    const [first, second] = screen.getAllByRole('group');
    fireEvent.click(within(first).getByRole('button', { name: 'Sans' }));
    fireEvent.click(within(first).getByRole('button', { name: 'Increase text size' }));

    expect(pressed(second)).toEqual(['Sans', 'Normal line spacing']);
    expect(within(second).getByText('20px')).toBeTruthy();
  });

  test('picks up a change saved in another tab', () => {
    render(<Paper showReadabilityControls>Text</Paper>);

    localStorage.setItem(PREFS_KEY, JSON.stringify({ font: 'dyslexic', size: 22, spacing: 'loose' }));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: PREFS_KEY }));
    });

    expect(pressed(screen.getByRole('group'))).toEqual(['Dyslexic', 'Loose line spacing']);
    expect(screen.getByText('22px')).toBeTruthy();
  });
});

describe('Paper direction', () => {
  test.each([
    { direction: PaperDirection.TOP, className: styles.stackTypeTop },
    { direction: 'top' as const, className: styles.stackTypeTop },
    { direction: 'bottom' as const, className: styles.stackTypeBottom },
  ])('a stack with direction $direction gets its class', ({ direction, className }) => {
    const { container } = render(
      <Paper variant={PaperVariant.STACK} direction={direction}>
        Text
      </Paper>,
    );

    expect(container.querySelector(`.${className}`)).toBeTruthy();
  });
});
