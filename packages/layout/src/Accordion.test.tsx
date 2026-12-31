import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { Accordion, AccordionItem } from '.';

const trigger = (name: string) => screen.getByRole('button', { name: new RegExp(name) });
const isOpen = (name: string) => trigger(name).getAttribute('aria-expanded') === 'true';

test('a controlled Accordion opens the items in value and reports toggles', () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <Accordion value={['b']} onChange={onChange}>
      <AccordionItem value="a" title="First">
        1
      </AccordionItem>
      <AccordionItem value="b" title="Second">
        2
      </AccordionItem>
    </Accordion>,
  );
  expect(isOpen('First')).toBe(false);
  expect(isOpen('Second')).toBe(true);

  fireEvent.click(trigger('First'));
  expect(onChange).toHaveBeenLastCalledWith(['a']);
  expect(isOpen('First')).toBe(false);

  rerender(
    <Accordion value={['a']} onChange={onChange}>
      <AccordionItem value="a" title="First">
        1
      </AccordionItem>
      <AccordionItem value="b" title="Second">
        2
      </AccordionItem>
    </Accordion>,
  );
  expect(isOpen('First')).toBe(true);
  expect(isOpen('Second')).toBe(false);
});

const Controlled = () => {
  const [open, setOpen] = useState<string[]>([]);
  return (
    <>
      <button type="button" onClick={() => setOpen([])}>
        Collapse all
      </button>
      <Accordion allowMultiple value={open} onChange={setOpen}>
        <AccordionItem value="a" title="First">
          1
        </AccordionItem>
        <AccordionItem value="b" title="Second">
          2
        </AccordionItem>
      </Accordion>
    </>
  );
};

test('Accordion can be driven by state, with allowMultiple', () => {
  render(<Controlled />);

  fireEvent.click(trigger('First'));
  fireEvent.click(trigger('Second'));
  expect(isOpen('First') && isOpen('Second')).toBe(true);

  fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
  expect(isOpen('First') || isOpen('Second')).toBe(false);
});

test('an uncontrolled Accordion opens defaultValue and still reports toggles', () => {
  const onChange = vi.fn();
  render(
    <Accordion defaultValue={['a']} onChange={onChange}>
      <AccordionItem value="a" title="First">
        1
      </AccordionItem>
      <AccordionItem value="b" title="Second" defaultOpen={false}>
        2
      </AccordionItem>
    </Accordion>,
  );
  expect(isOpen('First')).toBe(true);

  fireEvent.click(trigger('Second'));
  expect(isOpen('First')).toBe(false);
  expect(isOpen('Second')).toBe(true);
  expect(onChange).toHaveBeenLastCalledWith(['b']);
});

test('a standalone item can be controlled', () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(
    <AccordionItem title="Alone" open={false} onOpenChange={onOpenChange}>
      Body
    </AccordionItem>,
  );
  fireEvent.click(trigger('Alone'));
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(isOpen('Alone')).toBe(false);

  rerender(
    <AccordionItem title="Alone" open onOpenChange={onOpenChange}>
      Body
    </AccordionItem>,
  );
  expect(isOpen('Alone')).toBe(true);
});

test('items keep working uncontrolled, with defaultOpen', () => {
  render(
    <Accordion>
      <AccordionItem title="First" defaultOpen>
        1
      </AccordionItem>
      <AccordionItem title="Second">2</AccordionItem>
    </Accordion>,
  );
  expect(isOpen('First')).toBe(true);
  fireEvent.click(trigger('Second'));
  expect(isOpen('First')).toBe(false);
  expect(isOpen('Second')).toBe(true);
});
