import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, test, vi } from 'vitest';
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

test('Form clears field errors and reports the error when onSubmitAjax throws', async () => {
  const error = new Error('offline');
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  const onSubmitAjax = vi
    .fn()
    .mockResolvedValueOnce({ fieldErrors: { a: 'a is bad' } })
    .mockRejectedValueOnce(error);
  render(
    <Form onSubmitAjax={onSubmitAjax}>
      <Input name="a" type="text" />
      <Button type="submit">Save</Button>
    </Form>,
  );

  await act(async () => {
    fireEvent.click(screen.getByText('Save'));
  });
  expect(screen.getByText('a is bad')).toBeTruthy();

  await act(async () => {
    fireEvent.click(screen.getByText('Save'));
  });
  expect(screen.queryByText('a is bad')).toBeNull();
  expect(consoleError).toHaveBeenCalledWith(error);
  consoleError.mockRestore();
});

test('Form ignores another submit while onSubmitAjax is pending', async () => {
  let finish = () => {};
  const onSubmitAjax = vi.fn(
    () =>
      new Promise<void>(resolve => {
        finish = resolve;
      }),
  );
  const { container } = render(
    <Form onSubmitAjax={onSubmitAjax}>
      <Input name="a" type="text" />
    </Form>,
  );
  const form = container.querySelector('form') as HTMLFormElement;

  await act(async () => {
    fireEvent.submit(form);
    fireEvent.submit(form);
  });
  expect(onSubmitAjax).toHaveBeenCalledOnce();

  await act(async () => finish());
  await act(async () => {
    fireEvent.submit(form);
  });
  expect(onSubmitAjax).toHaveBeenCalledTimes(2);
});
