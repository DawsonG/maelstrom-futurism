import { Button } from '@maelstrom-futurism/button';
import { Container } from '@maelstrom-futurism/layout';
import { Tooltip } from '@maelstrom-futurism/tooltip';

import CodeView from '../components/CodeView';

function TooltipPage() {
  return (
    <Container>
      <h1>Tooltip</h1>
      <p>A short hint that appears next to the element it describes.</p>
      <CodeView>
        {`<Tooltip content="This is a tooltip" position="top | right | bottom | left" trigger="hover">Trigger</Tooltip>`}
      </CodeView>
      <Tooltip content="This is a tooltip" position="top" trigger="hover">
        Tooltip on Top
      </Tooltip>
      &nbsp;|&nbsp;
      <Tooltip content="This is a tooltip" position="right" trigger="hover">
        Tooltip on Right
      </Tooltip>
      &nbsp;|&nbsp;
      <Tooltip content="This is a tooltip" position="bottom" trigger="hover">
        Tooltip on Bottom
      </Tooltip>
      &nbsp;|&nbsp;
      <Tooltip content="This is a tooltip" position="left" trigger="hover">
        Tooltip on Left
      </Tooltip>
      <h2>Keyboard and click</h2>
      <p>
        The hover trigger also opens when its content takes keyboard focus. Use <code>trigger="click"</code> to open on
        click instead. <kbd>Escape</kbd> closes either one.
      </p>
      <CodeView>
        {`<Tooltip content="Opened by focus or hover"><Button>Hover or tab to me</Button></Tooltip>
<Tooltip content="Opened by a click" trigger="click"><Button>Click me</Button></Tooltip>`}
      </CodeView>
      <Tooltip content="Opened by focus or hover">
        <Button>Hover or tab to me</Button>
      </Tooltip>
      &nbsp;
      <Tooltip content="Opened by a click" trigger="click">
        <Button>Click me</Button>
      </Tooltip>
    </Container>
  );
}

export default TooltipPage;
