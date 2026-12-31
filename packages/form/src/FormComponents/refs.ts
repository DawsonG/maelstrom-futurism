import { type Ref, type RefObject, useEffect, useRef } from 'react';

export const mergeRefs =
  <T>(...refs: Array<Ref<T> | undefined>) =>
  (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as { current: T | null }).current = node;
    }
  };

/** Calls `onReset` after the field's form is reset, once the browser has restored the field's value. */
export const useFormReset = (
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  onReset: (field: HTMLInputElement | HTMLTextAreaElement) => void,
) => {
  const callback = useRef(onReset);
  callback.current = onReset;

  useEffect(() => {
    const form = fieldRef.current?.form;
    if (!form) return undefined;

    let timer: ReturnType<typeof setTimeout> | undefined;
    // The reset event fires before the fields are reset.
    const handleReset = () => {
      timer = setTimeout(() => {
        if (fieldRef.current) callback.current(fieldRef.current);
      });
    };
    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
      clearTimeout(timer);
    };
  }, [fieldRef]);
};
