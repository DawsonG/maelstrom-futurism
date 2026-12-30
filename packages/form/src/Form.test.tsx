import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, test } from 'vitest';
import { Button } from '@maelstrom-futurism/button';
import { Combobox, Form, Input, Select } from '.';

test('Form shows returned field errors on every kind of field', async () => {
  const names = ['a', 'b', 'c'];
  render(
    <Form onSubmitAjax={async () => ({ fieldErrors: Object.fromEntries(names.map(name => [name, `${name} is bad`])) })}>
      <Input name="a" type="text" />
      <Select name="b" options={[]} />
      <div>
        <Combobox name="c" options={[]} />
      </div>
      <Button type="submit">Save</Button>
    </Form>,
  );
  await act(async () => {
    fireEvent.click(screen.getByText('Save'));
  });
  for (const name of names) expect(screen.getByText(`${name} is bad`)).toBeTruthy();
});

const RenderProp = ({ children }: { children: (text: string) => ReactNode }) => <div>{children('rendered')}</div>;

test('Form leaves render-prop children alone while decorating fields', () => {
  render(
    <Form onSubmitAjax={async () => {}}>
      <section>
        <RenderProp>{text => <span>{text}</span>}</RenderProp>
      </section>
    </Form>,
  );
  expect(screen.getByText('rendered')).toBeTruthy();
});
