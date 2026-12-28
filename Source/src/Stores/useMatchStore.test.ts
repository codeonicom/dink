import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DoublesNames, MatchConfig, Pair } from '../Types/Game';
import { useHistoryStore } from './useHistoryStore';
import {
  liveSummaryOf,
  selectHasLiveMatch,
  selectHasProgress,
  UNDO_LIMIT,
  useMatchStore,
} from './useMatchStore';

const singles: MatchConfig = {
  mode: 'singles',
  names: ['You', 'Riley'] as Pair,
  target: 11,
  winByTwo: false,
};

const doubles: MatchConfig = {
  mode: 'doubles',
  names: [
    ['You', 'Sam'],
    ['Theo', 'Mara'],
  ] as DoublesNames,
  target: 11,
  winByTwo: true,
};

const store = () => useMatchStore.getState();

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
  localStorage.clear();
  useMatchStore.getState().discard();
  useHistoryStore.setState({ matches: [], roster: [], rosterSeeded: false });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useMatchStore', () => {
  it('ignores scoring, undo and record before a match starts', () => {
    store().award(0);
    store().undo();
    expect(store().state).toBeNull();
    expect(store().record()).toBeNull();
  });

  it('starts a fresh match at 0-0 with nothing to undo', () => {
    store().start(singles);
    expect(store().state?.score).toEqual([0, 0]);
    expect(store().past).toEqual([]);
    expect(store().createdAt).toBe(1_000_000);
    expect(store().finishedAt).toBeNull();
  });

  it('scores a point for the serving player and snapshots the previous state', () => {
    store().start(singles);
    store().award(0);
    expect(store().state?.score).toEqual([1, 0]);
    expect(store().past).toHaveLength(1);
    expect(store().past[0].score).toEqual([0, 0]);
  });

  it('undoes every point back to the exact starting state', () => {
    store().start(doubles);
    const start = store().state;
    [0, 0, 1, 1, 0, 1].forEach((w) => store().award(w as 0 | 1));
    expect(store().past).toHaveLength(6);
    for (let i = 0; i < 6; i++) store().undo();
    expect(store().state).toEqual(start);
    expect(store().past).toEqual([]);
    store().undo();
    expect(store().state).toEqual(start);
  });

  it('finishes the match, stops scoring, and builds a history record', () => {
    store().start(singles);
    for (let i = 0; i < 10; i++) store().award(0);
    expect(store().finishedAt).toBeNull();
    expect(store().record()).toBeNull();
    vi.setSystemTime(1_000_000 + 90_000);
    store().award(0);
    expect(store().finishedAt).toBe(1_090_000);

    store().award(1); // ignored once the match is over
    expect(store().state?.score).toEqual([11, 0]);

    vi.setSystemTime(1_000_000 + 600_000);
    const rec = store().record();
    expect(rec).toMatchObject({
      mode: 'singles',
      names: ['You', 'Riley'],
      score: [11, 0],
      winner: 0,
      target: 11,
      durationMs: 90_000,
      date: 1_600_000,
    });
    expect(rec?.id).toMatch(/^m1600000-\d+$/);
  });

  it('gives each record its own id', () => {
    store().start({ ...singles, target: 11 });
    for (let i = 0; i < 11; i++) store().award(0);
    expect(store().record()?.id).not.toBe(store().record()?.id);
  });

  it('copies names into the record so later renames do not change it', () => {
    store().start(doubles);
    for (let i = 0; i < 11; i++) store().award(0);
    const rec = store().record()!;
    store().setName(0, 0, 'Changed');
    expect((rec.names as DoublesNames)[0][0]).toBe('You');
  });

  it('reopens play when the winning point is undone', () => {
    store().start(singles);
    for (let i = 0; i < 11; i++) store().award(0);
    store().undo();
    expect(store().finishedAt).toBeNull();
    expect(store().state?.score).toEqual([10, 0]);
    store().award(0);
    expect(store().state?.score).toEqual([11, 0]);
  });

  it('renames a singles player without touching the other', () => {
    store().start(singles);
    store().setName(1, 'Jo');
    expect(store().state?.names).toEqual(['You', 'Jo']);
  });

  it('renames one doubles player by team and slot', () => {
    store().start(doubles);
    store().setName(1, 0, 'Jo');
    expect(store().state?.names).toEqual([
      ['You', 'Sam'],
      ['Jo', 'Mara'],
    ]);
  });

  it('ignores renames when there is no match', () => {
    store().setName(0, 'Jo');
    expect(store().state).toBeNull();
  });

  it('restarts with the same setup on reset, including renamed players', () => {
    store().start(singles);
    store().setName(0, 'Ana');
    store().award(0);
    vi.setSystemTime(2_000_000);
    store().reset();
    expect(store().state).toMatchObject({
      mode: 'singles',
      names: ['Ana', 'Riley'],
      score: [0, 0],
      target: 11,
      winByTwo: false,
    });
    expect(store().past).toEqual([]);
    expect(store().createdAt).toBe(2_000_000);
  });

  it('keeps the serves-first choice through a rematch', () => {
    store().start({ ...doubles, servesFirst: 1 });
    store().award(1);
    store().reset();
    expect(store().state).toMatchObject({
      servesFirst: 1,
      serverD: { team: 1, number: 2 },
      serverPlayer: 0,
    });
  });
});

const history = () => useHistoryStore.getState().matches;
const winSingles = () => {
  store().start(singles);
  for (let i = 0; i < 11; i++) store().award(0);
};

describe('saving a won match to history', () => {
  it('saves at the winning point, exactly once', () => {
    store().start(singles);
    for (let i = 0; i < 10; i++) store().award(0);
    expect(history()).toHaveLength(0);
    store().award(0);
    store().award(0);
    expect(history()).toHaveLength(1);
    expect(history()[0]).toEqual(store().result);
  });

  it.each(['reset', 'discard'] as const)('keeps the record after %s', (action) => {
    winSingles();
    store()[action]();
    expect(history()).toHaveLength(1);
    expect(store().result).toBeNull();
  });

  it('keeps the record when a new match starts', () => {
    winSingles();
    store().start(doubles);
    expect(history()).toHaveLength(1);
  });

  it('removes the record when the winning point is undone, and saves it again', () => {
    winSingles();
    store().undo();
    expect(history()).toHaveLength(0);
    expect(store().result).toBeNull();
    store().award(0);
    expect(history()).toHaveLength(1);
  });

  it('carries a rename after the win into the record', () => {
    winSingles();
    store().setName(1, 'Jo');
    expect(history()[0].names).toEqual(['You', 'Jo']);
    expect(store().result?.names).toEqual(['You', 'Jo']);
  });
});

describe('renaming during a match', () => {
  it('survives undo, however far back', () => {
    store().start(doubles);
    [0, 0, 1, 1].forEach((w) => store().award(w as 0 | 1));
    const before = store().past.map((p) => p.score);
    store().setName(0, 0, 'Jo');
    store().undo();
    expect((store().state!.names as DoublesNames)[0][0]).toBe('Jo');
    expect(store().state!.score).toEqual(before[3]);
    while (store().past.length) store().undo();
    expect((store().state!.names as DoublesNames)[0][0]).toBe('Jo');
  });

  it('also renames the server the restored event names', () => {
    store().start(singles);
    store().award(0);
    store().award(0);
    store().setName(0, 'Jo');
    store().undo();
    expect(store().state!.event?.name).toBe('Jo');
  });
});

describe('progress worth asking about', () => {
  it('is gone once everything is undone back to the start', () => {
    store().start(singles);
    store().award(1);
    store().undo();
    expect(store().state!.event).toBeNull();
    expect(selectHasProgress(store())).toBe(false);
  });

  it('remains when the undo stack is lost or used up', () => {
    store().start(singles);
    store().award(0);
    store().award(0);
    useMatchStore.setState({ past: [] });
    expect(selectHasProgress(store())).toBe(true);
  });

  it('remains after undoing everything a capped stack holds', () => {
    store().start(singles);
    for (let i = 0; i < UNDO_LIMIT + 15; i++) store().award(i % 2 === 0 ? 1 : 0);
    while (store().past.length) store().undo();
    expect(selectHasProgress(store())).toBe(true);
  });
});

describe('selectors for the shell', () => {
  it('tracks a live match and its progress, including serve changes at 0-0', () => {
    expect(selectHasLiveMatch(store())).toBe(false);
    store().start(doubles);
    expect([selectHasLiveMatch(store()), selectHasProgress(store())]).toEqual([true, false]);
    store().award(1);
    expect(store().state?.score).toEqual([0, 0]);
    expect(selectHasProgress(store())).toBe(true);
    for (let i = 0; i < 11; i++) store().award(1);
    expect([selectHasLiveMatch(store()), selectHasProgress(store())]).toEqual([false, false]);
  });

  it('summarises a match for the resume card', () => {
    store().start(doubles);
    store().award(0);
    expect(liveSummaryOf(store().state!)).toEqual({
      mode: 'doubles',
      target: 11,
      sides: ['You & Sam', 'Theo & Mara'],
      score: [1, 0],
      servingTeam: 0,
      serverName: 'You',
    });
  });
});

describe('the saved match', () => {
  const KEY = 'dink-match-v1';
  const reload = async (raw: string) => {
    store().discard();
    localStorage.setItem(KEY, raw);
    await useMatchStore.persist.rehydrate();
  };

  it('comes back after a reload with its undo stack', async () => {
    store().start(doubles);
    [0, 0, 1].forEach((w) => store().award(w as 0 | 1));
    const before = store();
    await reload(localStorage.getItem(KEY)!);
    expect(store().state).toEqual(before.state);
    expect(store().past).toEqual(before.past);
    expect(store().createdAt).toBe(before.createdAt);
    store().undo();
    expect(store().state).toEqual(before.past[2]);
  });

  it('caps the undo stack', () => {
    store().start(singles);
    // Trading the serve never scores, so the game cannot end.
    for (let i = 0; i < UNDO_LIMIT + 20; i++) store().award(i % 2 === 0 ? 1 : 0);
    expect(store().past).toHaveLength(UNDO_LIMIT);
  });

  it.each([
    ['not JSON', '{oops'],
    ['a foreign shape', JSON.stringify({ state: { state: { mode: 'golf' } }, version: 1 })],
    ['another version', JSON.stringify({ state: {}, version: 9 })],
  ])('is discarded when it holds %s', async (_, raw) => {
    await reload(raw);
    expect(store().state).toBeNull();
    expect(store().past).toEqual([]);
  });
});
