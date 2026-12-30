import { useState } from 'react';
import { css } from '@emotion/react';
import { Button } from '@maelstrom-futurism/button';
import { Combobox, Select } from '@maelstrom-futurism/form';
import { Container } from '@maelstrom-futurism/layout';

import CodeView from '../components/CodeView';

const COUNTRIES = ['Argentina', 'Canada', 'Iceland', 'Japan', 'Kenya', 'Netherlands', 'New Zealand', 'Norway', 'Peru'];
const countryOptions = COUNTRIES.map(country => ({ value: country.toLowerCase(), label: country }));

const roleOptions = [
  { value: 'read', label: 'Read only' },
  { value: 'write', label: 'Read and write' },
];

const statusOptions = [
  { value: 'draft', label: 'Draft' },
  {
    label: 'Published',
    options: [
      { value: 'link', label: 'Anyone with the link' },
      { value: 'public', label: 'Public' },
    ],
  },
];

const demoStyle = css`
  max-width: 360px;
  margin-bottom: 40px;
  background-color: inherit;
`;

const SelectPage = () => {
  const [country, setCountry] = useState('');

  return (
    <Container>
      <h1>Select &amp; Combobox</h1>
      <p>
        <code>Select</code> is a styled native <code>&lt;select/&gt;</code>. Use it for short lists.{' '}
        <code>Combobox</code> filters its options as you type, which suits longer ones.
      </p>
      <p>
        Found in <code>@maelstrom-futurism/form</code> and <code>maelstrom-futurism</code>.
      </p>

      <h2>Select</h2>
      <p>
        Pass <code>options</code>, optionally in groups. A <code>placeholder</code> shows until something is chosen.
      </p>
      <CodeView>{`<Select
    name="visibility"
    label="Visibility"
    placeholder="Choose one"
    options={[
        { value: "draft", label: "Draft" },
        {
            label: "Published",
            options: [
                { value: "link", label: "Anyone with the link" },
                { value: "public", label: "Public" },
            ],
        },
    ]}
/>`}</CodeView>
      <div css={demoStyle}>
        <Select
          name="visibility"
          label="Visibility"
          placeholder="Choose one"
          options={statusOptions}
          helpText="Who can read this novel"
        />
      </div>

      <h2>Small</h2>
      <p>
        <code>size=&quot;sm&quot;</code> matches small buttons, for rows and toolbars. Without a <code>label</code>,
        pass an <code>aria-label</code>.
      </p>
      <CodeView>{`<Select size="sm" aria-label="Role for Ada" options={roles} />`}</CodeView>
      <div css={[demoStyle, css`display: flex; gap: 16px; align-items: center;`]}>
        <Select size="sm" aria-label="Role for Ada" options={roleOptions} />
        <Button size="sm">Remove</Button>
      </div>

      <h2>Validation</h2>
      <CodeView>{`<Select ... validationState="alert" validationMessage="Choose who can read this" />`}</CodeView>
      <div css={demoStyle}>
        <Select
          name="visibility-error"
          label="Visibility"
          placeholder="Choose one"
          options={statusOptions}
          validationState="alert"
          validationMessage="Choose who can read this"
        />
      </div>

      <h2>Combobox</h2>
      <p>
        Type to filter, use the arrow keys to move, <kbd>Enter</kbd> to choose and <kbd>Escape</kbd> to cancel. Clearing
        the text clears the choice. <code>onChange</code> receives the option&apos;s value.
      </p>
      <CodeView>{`const [country, setCountry] = useState("");

<Combobox name="country" label="Country" options={countries} value={country} onChange={setCountry} />`}</CodeView>
      <div css={demoStyle}>
        <Combobox
          name="country"
          label="Country"
          placeholder="Search countries"
          options={countryOptions}
          value={country}
          onChange={setCountry}
          helpText={country ? `Value: ${country}` : 'Nothing chosen'}
        />
      </div>
      <div css={css`height: 200px;`} />
    </Container>
  );
};

export default SelectPage;
