import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Button, ButtonGroup } from '.';

const radii = (name: string) => {
  const style = getComputedStyle(screen.getByRole('button', { name }));
  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map(radius => radius === '0px');
};

test('ButtonGroup squares only the corners where its buttons meet', () => {
  render(
    <ButtonGroup>
      <Button>One</Button>
      <Button>Two</Button>
      <Button>Three</Button>
    </ButtonGroup>,
  );
  // [top-left, top-right, bottom-right, bottom-left] squared?
  expect(radii('One')).toEqual([false, true, true, false]);
  expect(radii('Two')).toEqual([true, true, true, true]);
  expect(radii('Three')).toEqual([true, false, false, true]);
});

test('a ButtonGroup with one button keeps all its corners', () => {
  render(
    <ButtonGroup>
      <Button>Only</Button>
    </ButtonGroup>,
  );
  expect(radii('Only')).toEqual([false, false, false, false]);
});

test('ButtonGroup is a named group that passes its props through', () => {
  render(
    <ButtonGroup aria-label="Text alignment" className="toolbar" data-testid="group">
      <Button>Left</Button>
    </ButtonGroup>,
  );
  const group = screen.getByRole('group', { name: 'Text alignment' });
  expect(group.classList).toContain('toolbar');
  expect(group.dataset.testid).toBe('group');
});
