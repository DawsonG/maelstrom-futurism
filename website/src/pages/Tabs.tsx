import { useState } from 'react';
import { css } from '@emotion/react';
import { Container } from '@maelstrom-futurism/layout';
import { SegmentedControl, Tabs } from '@maelstrom-futurism/tabs';

import CodeView from '../components/CodeView';

const demoStyle = css`margin-bottom: 40px;`;

const sideItems = [
  { id: 'profile', label: 'Profile', content: <p>Your name and picture.</p> },
  { id: 'notifications', label: 'Notifications', count: 2, content: <p>What we email you about.</p> },
  { id: 'billing', label: 'Billing', content: <p>Your plan and invoices.</p> },
];

const TabsPage = () => {
  const [mode, setMode] = useState<'write' | 'preview'>('write');

  return (
    <Container>
      <h1>Tabs &amp; SegmentedControl</h1>
      <p>
        Use <code>Tabs</code> to switch between sections of a page, and <code>SegmentedControl</code> to pick one of a
        few short options.
      </p>
      <p>
        Found in <code>@maelstrom-futurism/tabs</code> and <code>maelstrom-futurism</code>.
      </p>

      <h2>Tabs</h2>
      <p>
        The arrow keys, <kbd>Home</kbd> and <kbd>End</kbd> move between tabs. Only the active tab&apos;s{' '}
        <code>content</code> is mounted.
      </p>
      <CodeView>{`<Tabs
    aria-label="Novel"
    items={[
        { id: "chapters", label: "Chapters", count: 12, content: <Chapters /> },
        { id: "readers", label: "Readers", count: 3, content: <Readers /> },
        { id: "stats", label: "Stats", disabled: true },
        { id: "settings", label: "Settings", content: <Settings /> },
    ]}
/>`}</CodeView>
      <div css={demoStyle}>
        <Tabs
          aria-label="Novel"
          items={[
            { id: 'chapters', label: 'Chapters', count: 12, content: <p>Twelve chapters and counting.</p> },
            { id: 'readers', label: 'Readers', count: 3, content: <p>Three loyal readers.</p> },
            { id: 'stats', label: 'Stats', disabled: true },
            { id: 'settings', label: 'Settings', content: <p>Title, cover and visibility.</p> },
          ]}
        />
      </div>

      <h2>Placement</h2>
      <p>
        Set <code>placement</code> to <code>left</code> or <code>right</code> to stack the tabs beside their content.
        The up and down arrow keys then move between them.
      </p>
      <CodeView>{`<Tabs placement="left" aria-label="Account" items={items} />`}</CodeView>
      <div css={demoStyle}>
        <Tabs placement="left" aria-label="Account, left" items={sideItems} />
      </div>
      <CodeView>{`<Tabs placement="right" aria-label="Account" items={items} />`}</CodeView>
      <div css={demoStyle}>
        <Tabs placement="right" aria-label="Account, right" items={sideItems} />
      </div>

      <h2>Rendering the content yourself</h2>
      <p>
        Leave out <code>content</code> and use <code>value</code> with <code>onChange</code>, for example to keep the
        active tab in the URL.
      </p>
      <CodeView>{`<Tabs items={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} value={tab} onChange={setTab} />`}</CodeView>

      <h2>SegmentedControl</h2>
      <p>
        A group of radio buttons underneath, so it can be submitted with a form when given a <code>name</code>.
      </p>
      <CodeView>{`<SegmentedControl
    aria-label="Editor mode"
    options={[{ value: "write", label: "Write" }, { value: "preview", label: "Preview" }]}
    value={mode}
    onChange={setMode}
/>`}</CodeView>
      <div css={demoStyle}>
        <SegmentedControl
          aria-label="Editor mode"
          options={[
            { value: 'write', label: 'Write' },
            { value: 'preview', label: 'Preview' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <p>Mode: {mode}</p>
      </div>
    </Container>
  );
};

export default TabsPage;
