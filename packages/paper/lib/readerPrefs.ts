import { useSyncExternalStore } from 'react';

import {
  type FontOption,
  READER_FONTS,
  SIZE_MAX,
  SIZE_MIN,
  SPACING,
  type SpacingOption,
} from './Readability/ReadabilityBar';

const PREFS_KEY = 'mf-paper-prefs';

export interface ReaderPrefs {
  font: FontOption;
  size: number;
  spacing: SpacingOption;
}

const DEFAULT_PREFS: ReaderPrefs = { font: 'serif', size: 18, spacing: 'normal' };

const isKeyOf = <T extends object>(record: T, key: unknown): key is keyof T =>
  typeof key === 'string' && Object.keys(record).includes(key);

// Saved values come from another version of this code, another tab or the
// reader's devtools, so each is checked and falls back to its default.
const readPrefs = (): ReaderPrefs => {
  let saved: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
    if (parsed && typeof parsed === 'object') saved = parsed as Record<string, unknown>;
  } catch {
    // No storage (SSR, blocked), or a value that isn't JSON.
  }
  const { font, size, spacing } = saved;
  return {
    font: isKeyOf(READER_FONTS, font) ? font : DEFAULT_PREFS.font,
    size:
      typeof size === 'number' && Number.isFinite(size)
        ? Math.min(SIZE_MAX, Math.max(SIZE_MIN, size))
        : DEFAULT_PREFS.size,
    spacing: isKeyOf(SPACING, spacing) ? spacing : DEFAULT_PREFS.spacing,
  };
};

// One copy of the prefs, shared by every mounted Paper. Dropped when the last
// one unmounts, so the next mount reads storage afresh.
let current: ReaderPrefs | null = null;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) listener();
};

const onStorage = (event: StorageEvent) => {
  // `key` is null when another tab clears storage.
  if (event.key !== PREFS_KEY && event.key !== null) return;
  current = readPrefs();
  notify();
};

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener('storage', onStorage);
    current = null;
  };
};

const getPrefs = (): ReaderPrefs => {
  current ??= readPrefs();
  return current;
};

const getServerPrefs = (): ReaderPrefs => DEFAULT_PREFS;

export const updatePrefs = (change: Partial<ReaderPrefs>): void => {
  current = { ...getPrefs(), ...change };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(current));
  } catch {
    // Storage is unavailable: the change lasts until the page reloads.
  }
  notify();
};

export const useReaderPrefs = (): ReaderPrefs => useSyncExternalStore(subscribe, getPrefs, getServerPrefs);
