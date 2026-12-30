import { render, screen } from '@testing-library/react';
import { css } from '@emotion/react';
import { describe, expect, test } from 'vitest';
import Box from './Box';
import ContentBox from './ContentBox';

const styleOf = (text: string) => getComputedStyle(screen.getByText(text));

describe('Box', () => {
  test('applies padding from both the short and long prop', () => {
    render(
      <>
        <Box p="4px">short</Box>
        <Box padding="6px">long</Box>
      </>,
    );
    expect(styleOf('short').padding).toBe('4px');
    expect(styleOf('long').padding).toBe('6px');
  });

  test('keeps style props off the DOM element but passes others through', () => {
    render(
      <Box bg="red" p="1px" m="1px" w="10px" h="10px" border="none" width="10px" title="hi">
        box
      </Box>,
    );
    expect(screen.getByText('box').getAttributeNames().sort()).toEqual(['class', 'title']);
  });
});

describe('ContentBox padding', () => {
  test('defaults, and can be overridden by prop or styles', () => {
    render(
      <>
        <ContentBox>default</ContentBox>
        <ContentBox p="2px">prop</ContentBox>
        <ContentBox styles={css`padding: 3px;`}>styles</ContentBox>
      </>,
    );
    expect(styleOf('default').padding).toBe('0.75rem');
    expect(styleOf('prop').padding).toBe('2px');
    expect(styleOf('styles').padding).toBe('3px');
  });
});
