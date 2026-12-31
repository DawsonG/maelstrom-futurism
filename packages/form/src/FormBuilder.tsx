import type React from 'react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { capitalize, isFunction } from '@maelstrom-futurism/core';
import { Button } from '@maelstrom-futurism/button';

import { Input } from './FormComponents/Input';

type ModelItem = {
  label?: string;
  name: string;
  contentType: string;
};

type Values = Record<string, string>;

interface FormBuilderProps {
  model: ModelItem[];

  /** The field values. When they change, they replace any edits. */
  values?: Values;
  emitChange?: (name: string, value: string) => void;

  /** Called with every field's value, including the ones left empty */
  onSubmit?: (values: Values) => void;

  /** The submit button's label. Defaults to 'Save'. */
  submitLabel?: ReactNode;
}

const sameValues = (a: Values | undefined, b: Values | undefined) => {
  const aKeys = Object.keys(a ?? {});
  return aKeys.length === Object.keys(b ?? {}).length && aKeys.every(key => a?.[key] === b?.[key]);
};

const FormBuilder = ({ model, values, onSubmit, emitChange, submitLabel = 'Save' }: FormBuilderProps) => {
  const [internalValues, setInternalValues] = useState<Values>(values ?? {});
  const [lastValues, setLastValues] = useState(values);

  // Compared by content, so a `values` object recreated on each render keeps the user's edits.
  if (!sameValues(values, lastValues)) {
    setLastValues(values);
    setInternalValues(values ?? {});
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const {
      currentTarget: { name, value },
    } = e;
    setInternalValues({ ...internalValues, [name]: value });
    if (emitChange && isFunction(emitChange)) emitChange(name, value);
  };

  const submitForm = (e: FormEvent) => {
    e.preventDefault();

    if (onSubmit && isFunction(onSubmit)) {
      onSubmit({ ...Object.fromEntries(model.map(m => [m.name, ''])), ...internalValues });
    }
  };

  const mapFields = (m: ModelItem) => {
    const constantFields = {
      name: m.name,
      label: m.label || capitalize(m.name),
      onChange,
      type: m.contentType,
      value: internalValues[m.name] ?? '',
    };

    return <Input key={constantFields.name} {...constantFields} />;
  };

  return (
    <form style={{ backgroundColor: 'inherit' }} onSubmit={submitForm}>
      {model.map(m => mapFields(m))}

      <Button type="submit" styles={{ marginTop: 'var(--mf-space-3)' }}>
        {submitLabel}
      </Button>
    </form>
  );
};

export default FormBuilder;
