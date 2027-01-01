import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Icon } from '.';

test('a style passed to Icon keeps its size and layout', () => {
  render(<Icon icon="Check" size={16} style={{ marginLeft: '4px', padding: 0 }} data-testid="icon" />);
  const { style } = screen.getByTestId('icon');

  expect(style.width).toBe('16px');
  expect(style.height).toBe('16px');
  expect(style.display).toBe('inline-flex');
  expect(style.marginLeft).toBe('4px');
  expect(style.padding).toBe('0px');
});
