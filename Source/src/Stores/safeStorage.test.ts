import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Pair } from '../Types/Game';
import { useHistoryStore } from './useHistoryStore';
import { useMatchStore } from './useMatchStore';
import { useSettingsStore } from './useSettingsStore';

const refuse = () => {
  throw new DOMException('full', 'QuotaExceededError');
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('a storage that refuses everything', () => {
  it('leaves all three stores working in memory', () => {
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, removeItem: refuse });
    useHistoryStore.setState({ matches: [], roster: [] });
    useSettingsStore.getState().update({ target: 15 });
    useMatchStore.getState().start({
      mode: 'singles',
      names: ['Ana', 'Ben'] as Pair,
      target: 11,
      winByTwo: false,
    });
    for (let i = 0; i < 11; i++) useMatchStore.getState().award(0);

    expect(useSettingsStore.getState().target).toBe(15);
    expect(useMatchStore.getState().state?.score).toEqual([11, 0]);
    expect(useHistoryStore.getState().matches).toHaveLength(1);
    expect(() => useMatchStore.persist.clearStorage()).not.toThrow();
  });
});
