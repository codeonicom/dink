/* matchSnapshot.ts — what of the live match is saved in the browser, and the
 * check that decides whether saved data can be trusted on the next load. */

import type { MatchRecord, MatchState } from '../Types/Game';

export interface MatchSnapshot {
  state: MatchState | null;
  /** Undo snapshots of prior core states, oldest first. */
  past: MatchState[];
  createdAt: number;
  finishedAt: number | null;
  /** The history record of this match once it is won, otherwise null. */
  result: MatchRecord | null;
  /** True once this match has been added to the public finished-match total. */
  counted: boolean;
}

export const EMPTY_SNAPSHOT: MatchSnapshot = {
  state: null,
  past: [],
  createdAt: 0,
  finishedAt: null,
  result: null,
  counted: false,
};

type Fields = Record<string, unknown>;

const isFields = (v: unknown): v is Fields => typeof v === 'object' && v !== null;
const isIdx = (v: unknown): boolean => v === 0 || v === 1;
const isPairOf = (v: unknown, ok: (x: unknown) => boolean): boolean =>
  Array.isArray(v) && v.length === 2 && v.every(ok);
const isName = (v: unknown): boolean => typeof v === 'string';

function isMatchState(v: unknown): v is MatchState {
  if (!isFields(v) || !isFields(v.serverD)) return false;
  const namesOk =
    v.mode === 'singles'
      ? isPairOf(v.names, isName)
      : v.mode === 'doubles' && isPairOf(v.names, (t) => isPairOf(t, isName));

  return (
    namesOk &&
    Number.isFinite(v.target) &&
    typeof v.winByTwo === 'boolean' &&
    typeof v.isFirstService === 'boolean' &&
    isPairOf(v.score, Number.isFinite) &&
    isIdx(v.servesFirst) &&
    isIdx(v.server) &&
    isIdx(v.serverPlayer) &&
    isIdx(v.serverD.team) &&
    (v.serverD.number === 1 || v.serverD.number === 2) &&
    isPairOf(v.positions, (p) => isPairOf(p, isIdx))
  );
}

/** The saved match, or an empty one when the data cannot be read. A damaged undo
 * stack or result is dropped without losing the score. */
export function restoreSnapshot(saved: unknown): MatchSnapshot {
  if (!isFields(saved) || !isMatchState(saved.state)) return EMPTY_SNAPSHOT;
  const { past, createdAt, finishedAt, result, counted } = saved;

  return {
    state: saved.state,
    past: Array.isArray(past) && past.every(isMatchState) ? past : [],
    createdAt: typeof createdAt === 'number' ? createdAt : Date.now(),
    finishedAt: typeof finishedAt === 'number' ? finishedAt : null,
    result:
      isFields(result) && typeof result.id === 'string' ? (result as unknown as MatchRecord) : null,
    counted: counted === true,
  };
}
