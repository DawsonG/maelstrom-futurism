export const isFunction = (analysisTarget: unknown): analysisTarget is (...args: never[]) => unknown =>
  typeof analysisTarget === 'function';

export const isString = (analysisTarget: unknown) =>
  typeof analysisTarget === 'string' || analysisTarget instanceof String;
