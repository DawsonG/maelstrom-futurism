/**
 * This is an opinionated layout component for Maelstrom Futurism.  It
 * assumes the page has a navigation bar at the top and a sidebar on the left.
 */
import type React from 'react';
import type { ReactNode } from 'react';
import { css } from '@emotion/react';

const pageLayoutStyle = css`
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    height: 100dvh;
`;

// Fills the height the navbar leaves, whatever the navbar's actual height.
const contentStyle = css`
    display: flex;
    flex: 1;
    min-height: 0;
    width: 100%;
`;

interface PageLayoutProps {
  navbar?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}

const PageLayout = ({ navbar, sidebar, children }: PageLayoutProps): ReactNode => {
  return (
    <div css={pageLayoutStyle} data-testid="page-layout">
      {navbar}

      <div css={contentStyle}>
        {sidebar}

        {children}
      </div>
    </div>
  );
};

export default PageLayout;
