import { css } from '@emotion/react';
import { Box, type BoxProps, isSerializedStyles } from '@maelstrom-futurism/core';
import type { ReactNode, ReactElement } from 'react';
import type { ColumnProps } from './Column';

export type JustifyContent = 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
export type Direction = 'column' | 'row';

export interface GridProps extends Omit<BoxProps, 'css' | 'children' | 'primative'> {
  direction?: Direction;
  justifyContent?: JustifyContent;
  children: ReactElement<ColumnProps> | ReactElement<ColumnProps>[];
}

const Grid = ({ children, direction, justifyContent, styles, style, ...rest }: GridProps): ReactNode => {
  // Composed after Box's own styles, so Box's full width and card radius don't apply.
  const gridStyle = css`
        display: flex;
        flex: 0 1 auto;
        flex-direction: ${direction || 'row'};
        flex-wrap: wrap;
        ${justifyContent && `justify-content: ${justifyContent};`}
        ${!(rest.margin ?? rest.m) && 'margin-right: -0.5rem; margin-left: -0.5rem;'}
        border-radius: 0;

        background-color: inherit;
    `;

  const isEmotion = isSerializedStyles(styles);
  const composedStyles = isEmotion ? [gridStyle, ...(Array.isArray(styles) ? styles : [styles])] : gridStyle;
  const inlineStyle = styles && !isEmotion ? { ...styles, ...style } : style;

  return (
    <Box {...rest} width={rest.width ?? rest.w ?? 'auto'} styles={composedStyles} style={inlineStyle}>
      {children}
    </Box>
  );
};

export default Grid;
