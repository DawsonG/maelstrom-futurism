export const isFunction = (analysisTarget: unknown): analysisTarget is (...args: never[]) => unknown =>
  typeof analysisTarget === 'function';

export const isString = (analysisTarget: unknown): analysisTarget is string => typeof analysisTarget === 'string';
