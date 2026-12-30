import { useState, type ReactNode } from 'react';
import { css } from '@emotion/react';
import { Button } from '@maelstrom-futurism/button';
import { Container } from '@maelstrom-futurism/layout';
import { Modal, type Placement } from '@maelstrom-futurism/modal';

import CodeView from '../components/CodeView';

const placements: Placement[] = ['left', 'right', 'top', 'bottom'];

const PARAGRAPHS = Array.from({ length: 30 }, (_, i) => i + 1);

const rowStyle = css`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ModalPage = (): ReactNode => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isLongVisible, setIsLongVisible] = useState(false);
  const [drawerPlacement, setDrawerPlacement] = useState<Placement | null>(null);

  return (
    <Container>
      <h1>Modal</h1>

      <p>
        A modal dialog. It keeps keyboard focus inside while open, closes on <kbd>Escape</kbd> or a click on the
        backdrop, and returns focus to whatever opened it.
      </p>

      <CodeView>{`
import { useModal } from "@maelstrom-futurism/modal";

...

const [toggle, Modal] = useModal();

return (
    <Button onClick={toggle}>Open modal</Button>
    <Modal title="Modal Title">
        Contents of Modal
    </Modal>
);
`}</CodeView>

      <Button onClick={() => setIsVisible(true)}>Open modal</Button>
      <Modal title="Modal Title" size="xl" isShowing={isVisible} hide={() => setIsVisible(false)}>
        Contents of Modal
      </Modal>

      <h2>Footer</h2>
      <p>
        <code>footer</code> holds actions, and stays in view while long content scrolls. Give a modal without a{' '}
        <code>title</code> an <code>aria-label</code>.
      </p>

      <CodeView>{`<Modal
    title="Add a chapter"
    footer={<Button onClick={save}>Save</Button>}
    isShowing={isVisible}
    hide={() => setIsVisible(false)}
>
    ...
</Modal>`}</CodeView>

      <Button onClick={() => setIsLongVisible(true)}>Open long modal</Button>
      <Modal
        title="Add a chapter"
        size="sm"
        isShowing={isLongVisible}
        hide={() => setIsLongVisible(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsLongVisible(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsLongVisible(false)}>
              Save
            </Button>
          </>
        }
      >
        {PARAGRAPHS.map(number => (
          <p key={number}>Paragraph {number}. It was a dark and stormy night, and the drafts kept piling up.</p>
        ))}
      </Modal>

      <h2>Drawer</h2>
      <p>
        Pass <code>variant="drawer"</code> and a <code>placement</code>(<code>"left" | "right" | "top" | "bottom"</code>
        ) to anchor the panel to a viewport edge and slide it in from that side instead of the default fade+scale.
      </p>

      <CodeView>{`import { useState } from "react";
import { Modal } from "@maelstrom-futurism/modal";

const [isVisible, setIsVisible] = useState(false);

<Button onClick={() => setIsVisible(true)}>Open drawer</Button>
<Modal title="Drawer Title" variant="drawer" placement="right"
    isShowing={isVisible} hide={() => setIsVisible(false)}>
    Contents of Drawer
</Modal>
`}</CodeView>

      <div css={rowStyle}>
        {placements.map(placement => (
          <Button key={placement} onClick={() => setDrawerPlacement(placement)}>
            Open {placement} drawer
          </Button>
        ))}
      </div>

      <Modal
        title="Drawer Title"
        variant="drawer"
        placement={drawerPlacement ?? 'right'}
        isShowing={drawerPlacement !== null}
        hide={() => setDrawerPlacement(null)}
      >
        Contents of Drawer
      </Modal>

      <br />
      <br />
      <br />
      <br />
    </Container>
  );
};

export default ModalPage;
