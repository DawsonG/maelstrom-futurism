import { css } from '@emotion/react';
import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Column, Grid } from '.';

const gridOf = (ui: React.ReactElement) => render(ui).container.firstElementChild as HTMLElement;

test('Grid spans its negative margins instead of shifting left, without a card radius', () => {
  const grid = getComputedStyle(
    gridOf(
      <Grid>
        <Column xs={12}>A</Column>
      </Grid>,
    ),
  );
  expect(grid.width).toBe('auto');
  expect(grid.marginLeft).toBe('-0.5rem');
  expect(grid.marginRight).toBe('-0.5rem');
  expect(grid.borderRadius).toBe('0');
  expect(grid.display).toBe('flex');
});

test("Grid keeps a given width and margin, and the consumer's styles", () => {
  const grid = gridOf(
    <Grid width="50%" m="0" styles={css`gap: 4px;`} style={{ color: 'red' }}>
      <Column>A</Column>
    </Grid>,
  );
  const computed = getComputedStyle(grid);
  expect(computed.width).toBe('50%');
  expect(computed.marginLeft).toBe('0px');
  expect(computed.gap).toBe('4px');
  expect(grid.style.color).toBe('red');
});

test('Grid applies plain-object styles inline', () => {
  const grid = gridOf(
    <Grid styles={{ gap: '8px' }}>
      <Column>A</Column>
    </Grid>,
  );
  expect(grid.style.gap).toBe('8px');
  expect(getComputedStyle(grid).display).toBe('flex');
});
