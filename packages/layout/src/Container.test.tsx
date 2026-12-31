import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Container } from '.';

const styleOf = (ui: React.ReactElement) => {
  const element = render(ui).container.firstElementChild as HTMLElement;
  return {
    computed: getComputedStyle(element),
    css: [...document.querySelectorAll('style')].map(s => s.textContent).join(''),
  };
};

test('Container keeps the horizontal part of its padding prop', () => {
  const { computed } = styleOf(<Container padding="2rem 3rem">A</Container>);
  expect(computed.paddingLeft).toBe('3rem');
  expect(computed.paddingRight).toBe('3rem');
  expect(computed.paddingTop).toBe('2rem');
});

test('Container pads 1rem at the sides by default', () => {
  const { computed } = styleOf(<Container>A</Container>);
  expect(computed.paddingLeft).toBe('1rem');
  expect(computed.paddingTop).toBe('0px');
});

test('fluid Container fills the width', () => {
  const { computed } = styleOf(<Container fluid>A</Container>);
  expect(computed.width).toBe('100%');
});
