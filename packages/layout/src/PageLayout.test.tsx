import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { PageLayout } from '.';

const rulesFor = (element: Element) =>
  [...document.querySelectorAll('style')]
    .flatMap(style => (style.textContent ?? '').split('}'))
    .filter(rule => [...element.classList].some(name => rule.includes(name)))
    .join('}');

test('PageLayout sizes to the page without viewport widths, and fits the dynamic viewport height', () => {
  render(
    <PageLayout navbar={<nav>Nav</nav>}>
      <main>Content</main>
    </PageLayout>,
  );
  const layout = screen.getByTestId('page-layout');
  const content = screen.getByText('Content').parentElement as HTMLElement;

  expect(rulesFor(layout)).toContain('height:100dvh');
  expect(rulesFor(layout) + rulesFor(content)).not.toContain('100vw');
  expect(rulesFor(content)).toContain('flex:1');
  expect(rulesFor(content)).not.toContain('navbar-height');
});
