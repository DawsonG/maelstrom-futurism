import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { SegmentedControl, Tabs } from '.';

const items = [
  { id: 'chapters', label: 'Chapters', count: 3, content: 'Chapter list' },
  { id: 'stats', label: 'Stats', disabled: true, content: 'Numbers' },
  { id: 'settings', label: 'Settings', content: 'Preferences' },
];
const tab = (name: RegExp) => screen.getByRole('tab', { name });

describe('Tabs', () => {
  test('links the active tab and its panel', () => {
    render(<Tabs items={items} aria-label="Novel" />);
    expect(screen.getByRole('tablist', { name: 'Novel' })).toBeTruthy();

    const panel = screen.getByRole('tabpanel');
    expect(panel.textContent).toBe('Chapter list');
    expect(panel.getAttribute('aria-labelledby')).toBe(tab(/Chapters/).id);
    expect(tab(/Chapters/).getAttribute('aria-controls')).toBe(panel.id);
    expect(tab(/Chapters/).textContent).toContain('3');

    fireEvent.click(tab(/Settings/));
    expect(screen.getByRole('tabpanel').textContent).toBe('Preferences');
  });

  test('keyboard moves focus and selection, skipping disabled tabs', () => {
    const onChange = vi.fn();
    render(<Tabs items={items} onChange={onChange} />);
    expect(tab(/Settings/).tabIndex).toBe(-1);

    fireEvent.keyDown(tab(/Chapters/), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tab(/Settings/));
    expect(tab(/Settings/).getAttribute('aria-selected')).toBe('true');
    expect(onChange).toHaveBeenLastCalledWith('settings');

    fireEvent.keyDown(tab(/Settings/), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tab(/Chapters/));
    fireEvent.keyDown(tab(/Chapters/), { key: 'End' });
    expect(document.activeElement).toBe(tab(/Settings/));
    fireEvent.keyDown(tab(/Settings/), { key: 'Home' });
    expect(document.activeElement).toBe(tab(/Chapters/));
  });

  test.each(['left', 'right'] as const)('placement %s is vertical and uses the up and down keys', placement => {
    render(<Tabs items={items} placement={placement} />);
    expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe('vertical');

    fireEvent.keyDown(tab(/Chapters/), { key: 'ArrowRight' });
    expect(tab(/Chapters/).getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(tab(/Chapters/), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(tab(/Settings/));
    expect(screen.getByRole('tabpanel').textContent).toBe('Preferences');
    fireEvent.keyDown(tab(/Settings/), { key: 'ArrowUp' });
    expect(document.activeElement).toBe(tab(/Chapters/));
  });

  test('stays reachable by keyboard when the active tab is disabled', () => {
    render(<Tabs items={items} value="stats" />);
    expect(tab(/Chapters/).tabIndex).toBe(0);
    expect(tab(/Settings/).tabIndex).toBe(-1);
  });

  test('keyboard moves focus inside a shadow root', () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadowRoot = host.attachShadow({ mode: 'open' });
    const container = shadowRoot.appendChild(document.createElement('div'));
    const { getByRole } = render(<Tabs items={items} />, { container });

    fireEvent.keyDown(getByRole('tab', { name: /Chapters/ }), { key: 'ArrowRight' });
    expect(shadowRoot.activeElement).toBe(getByRole('tab', { name: /Settings/ }));
    host.remove();
  });

  test('leaves browser shortcuts alone', () => {
    render(<Tabs items={items} />);
    expect(fireEvent.keyDown(tab(/Chapters/), { key: 'ArrowLeft', altKey: true })).toBe(true);
    expect(tab(/Chapters/).getAttribute('aria-selected')).toBe('true');
  });

  test('controlled, without content: renders no panel and keeps the given tab', () => {
    const onChange = vi.fn();
    const plain = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ];
    render(<Tabs items={plain} value="a" onChange={onChange} />);

    fireEvent.click(tab(/B/));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
    expect(tab(/A/).getAttribute('aria-selected')).toBe('true');
    expect(tab(/A/).hasAttribute('aria-controls')).toBe(false);
    expect(screen.queryByRole('tabpanel')).toBeNull();
  });
});

describe('SegmentedControl', () => {
  const options = [
    { value: 'write', label: 'Write' },
    { value: 'preview', label: 'Preview' },
  ];

  test('is a named radio group that reports changes', () => {
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Mode" options={options} defaultValue="write" onChange={onChange} />);
    expect(screen.getByRole('radiogroup', { name: 'Mode' })).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>('Write').checked).toBe(true);

    fireEvent.click(screen.getByLabelText('Preview'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('preview');
    expect(screen.getByLabelText<HTMLInputElement>('Write').checked).toBe(false);
  });

  test('is submitted only when named', () => {
    const { container } = render(
      <form>
        <SegmentedControl options={options} defaultValue="write" />
        <SegmentedControl name="mode" options={options} defaultValue="preview" />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect([...new FormData(form)]).toEqual([['mode', 'preview']]);
  });
});
