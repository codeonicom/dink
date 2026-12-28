import { beforeEach, describe, expect, it } from 'vitest';

import type { MatchRecord } from '../Types/Game';
import { HISTORY_LIMIT, useHistoryStore } from './useHistoryStore';

const record: MatchRecord = {
  id: 'm1',
  mode: 'singles',
  names: ['Ana', 'Ben'],
  score: [11, 4],
  winner: 0,
  target: 11,
  durationMs: 1,
  date: 1,
};

const store = () => useHistoryStore.getState();
const remembered = () => store().roster.map((p) => p.name);

beforeEach(() => {
  useHistoryStore.setState({ matches: [], roster: [], rosterSeeded: false });
  store().addMatch(record);
});

const played = () => Object.fromEntries(store().roster.map((p) => [p.name, p.n]));
const match = (id: string, names: [string, string]): MatchRecord => ({ ...record, id, names });

describe('undoing the newest win', () => {
  it('takes back the games it added to the player list', () => {
    store().addMatch(match('m2', ['Ana', 'Cy']));
    expect(played()).toEqual({ Ana: 2, Ben: 1, Cy: 1 });
    store().removeMatch('m2');
    expect(played()).toEqual({ Ana: 1, Ben: 1 });
  });

  it('takes back the names as counted, even after a rename', () => {
    store().addMatch(match('m2', ['Ana', 'Cy']));
    store().renameMatch('m2', ['Ana', 'Dee']);
    store().removeMatch('m2');
    expect(played()).toEqual({ Ana: 1, Ben: 1 });
  });

  it('restores the oldest match of a full history', () => {
    for (let i = 2; i <= HISTORY_LIMIT; i++) store().addMatch(match(`m${i}`, ['Ana', 'Ben']));
    const full = store().matches;
    store().addMatch(match('new', ['Ana', 'Ben']));
    store().removeMatch('new');
    expect(store().matches).toEqual(full);
  });

  it('holds no more than one match beyond the limit', () => {
    for (let i = 2; i <= HISTORY_LIMIT + 5; i++) store().addMatch(match(`m${i}`, ['Ana', 'Ben']));
    expect(store().matches).toHaveLength(HISTORY_LIMIT + 1);
  });
});

describe('remembered players', () => {
  it('removes one, whatever its case, and leaves the matches', () => {
    store().removePlayer('ana');
    expect(remembered()).toEqual(['Ben']);
    expect(store().matches).toHaveLength(1);
  });

  it('clears them all and does not backfill them from history again', () => {
    store().clearPlayers();
    store().seedRoster();
    expect(remembered()).toEqual([]);
  });

  it('never remembers a fallback name', () => {
    store().clearPlayers();
    store().rememberPlayers([
      ['You', 'Partner'],
      ['Player 1', 'Player 2'],
    ]);
    store().rememberPlayers(['You', 'Opponent']);
    expect(remembered()).toEqual([]);
  });
});
