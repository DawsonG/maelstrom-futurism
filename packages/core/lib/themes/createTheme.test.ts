import { expect, test } from 'vitest';
import { createTheme } from './createTheme';

test('themes without colour overrides get their own colours', () => {
  const first = createTheme('nordLight');
  const second = createTheme('nordLight');
  const original = second.colors.primary;

  first.colors.primary = 'hotpink';
  expect(second.colors.primary).toBe(original);
  expect(createTheme('nordLight').colors.primary).toBe(original);
});

test('customColors are copied from the overrides', () => {
  const customColors = { brand: '#ff0066' };
  const theme = createTheme('nordDark', { customColors });

  customColors.brand = 'red';
  expect(theme.custom('brand')).toBe('#ff0066');
});
