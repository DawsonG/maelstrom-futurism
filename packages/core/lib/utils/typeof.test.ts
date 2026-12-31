import { describe, expect, expectTypeOf, test } from 'vitest';
import { isFunction, isString } from './typeof';

describe('typeof', () => {
  test('isFunction', () => {
    expect(isFunction(() => false)).toBe(true);
    expect(
      isFunction(function testCase() {
        return;
      }),
    ).toBe(true);
    expect(isFunction([])).toBe(false);
    expect(isFunction({})).toBe(false);
    expect(isFunction('string')).toBe(false);
  });

  test('isFunction accepts every kind of function', () => {
    expect(isFunction(async () => {})).toBe(true);
    expect(isFunction(function* generator() {})).toBe(true);
    expect(isFunction(async function* asyncGenerator() {})).toBe(true);
    expect(isFunction(class Example {})).toBe(true);
  });

  test('isFunction always returns a boolean', () => {
    for (const value of [null, undefined, 0, '', Number.NaN]) expect(isFunction(value)).toBe(false);
  });

  test('isString', () => {
    expect(isString('test')).toBe(true);
    expect(isString('')).toBe(true);
    expect(isString([])).toBe(false);
    expect(isString({})).toBe(false);
    expect(isString(undefined)).toBe(false);
  });

  test('isString leaves out boxed strings, and narrows to string', () => {
    expect(isString(new String('boxed'))).toBe(false);

    const value: unknown = 'text';
    if (isString(value)) expectTypeOf(value).toEqualTypeOf<string>();
  });
});
