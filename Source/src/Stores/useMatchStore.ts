/* useMatchStore.ts — the live match: score state, undo stack and result. It is
 * saved in the browser so a reload resumes it, and a won match goes into history
 * the moment the winning point is scored. */

import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type {
  Court,
  DoublesNames,
  MatchConfig,
  MatchNames,
  MatchRecord,
  MatchState,
  Mode,
  Pair,
  ServeEvent,
  Target,
  TeamIdx,
} from '../Types/Game';
import type { CourtView } from '../Utils/courtView';
import { report } from '../Utils/report';
import {
  award as engineAward,
  freshState,
  serverNameOf,
  servingSideOf,
  winnerOf,
} from '../Utils/scoringEngine';
import { subjectName } from '../Utils/wording';
import type { MatchSnapshot } from './matchSnapshot';
import { EMPTY_SNAPSHOT, restoreSnapshot } from './matchSnapshot';
import { safeStorage } from './safeStorage';
import { useHistoryStore } from './useHistoryStore';

/** How many rallies can be undone; well past the length of a long game to 21. */
export const UNDO_LIMIT = 300;

interface MatchStore extends MatchSnapshot {
  start: (config: MatchConfig) => void;
  award: (winner: TeamIdx) => void;
  /** Take back the last rally. On a won match this also removes it from history. */
  undo: () => void;
  setName: (idx: number, a: number | string, b?: string) => void;
  /** Restart with the same config (rematch). */
  reset: () => void;
  /** Drop the live match. A won match stays in history. */
  discard: () => void;
  /** Build a history record from the current match (or null if it is not won). */
  record: () => MatchRecord | null;
}

let recordSeq = 0;

const copyNames = (state: MatchState): MatchNames =>
  state.mode === 'singles'
    ? ([...(state.names as Pair)] as Pair)
    : ((state.names as DoublesNames).map((t) => [...t]) as DoublesNames);

function recordOf(
  state: MatchState,
  createdAt: number,
  finishedAt: number | null
): MatchRecord | null {
  const winner = winnerOf(state.score, state.target, state.winByTwo);
  if (winner == null) return null;

  return {
    id: `m${Date.now()}-${++recordSeq}`,
    mode: state.mode,
    names: copyNames(state),
    score: [...state.score] as [number, number],
    winner,
    target: state.target,
    durationMs: (finishedAt ?? Date.now()) - createdAt,
    date: Date.now(),
  };
}

/** The state under different names, including the server its last event names. */
function withNames(state: MatchState, names: MatchNames): MatchState {
  const next = { ...state, names };

  return { ...next, event: state.event && { ...state.event, name: serverNameOf(next) } };
}

function renamed(state: MatchState, idx: number, a: number | string, b?: string): MatchNames {
  if (state.mode === 'singles') {
    return (state.names as Pair).map((n, i) => (i === idx ? (a as string) : n)) as Pair;
  }

  return (state.names as DoublesNames).map((tm, ti) =>
    ti === idx ? (tm.map((p, pi) => (pi === a ? (b as string) : p)) as Pair) : tm
  ) as DoublesNames;
}

// One object literal of small actions, so it runs past the usual function length.
export const useMatchStore = create<MatchStore>()(
  persist(
    (set, get) => ({
      ...EMPTY_SNAPSHOT,

      start: (config) =>
        set({ ...EMPTY_SNAPSHOT, state: freshState(config), createdAt: Date.now() }),

      award: (winner) => {
        const { state, past, createdAt, finishedAt, counted } = get();
        if (!state || finishedAt) return;
        const next = engineAward(state, winner);
        const over = winnerOf(next.score, next.target, next.winByTwo) != null;
        const endedAt = over ? Date.now() : null;
        const result = over ? recordOf(next, createdAt, endedAt) : null;
        set({
          state: next,
          past: [...past, state].slice(-UNDO_LIMIT),
          finishedAt: endedAt,
          result,
          counted: counted || over,
        });
        if (!result) return;
        useHistoryStore.getState().addMatch(result);
        // Once per match, however often the winning point is undone and replayed.
        if (!counted) report('games');
      },

      undo: () => {
        const { past, result } = get();
        if (!past.length) return;
        set({
          state: past[past.length - 1],
          past: past.slice(0, -1),
          finishedAt: null,
          result: null,
        });
        if (result) useHistoryStore.getState().removeMatch(result.id);
      },

      setName: (idx, a, b) => {
        const { state, past, result } = get();
        if (!state) return;
        const names = renamed(state, idx, a, b);
        const next = withNames(state, names);
        set({
          state: next,
          // A name is not a rally: rewrite the undo stack so undo cannot bring the old one back.
          past: past.map((p) => withNames(p, names)),
          result: result && { ...result, names: copyNames(next) },
        });
        if (result) useHistoryStore.getState().renameMatch(result.id, copyNames(next));
      },

      reset: () => {
        const { state } = get();
        if (!state) return;
        const { mode, names, target, winByTwo, servesFirst } = state;
        get().start({ mode, names, target, winByTwo, servesFirst });
      },

      discard: () => set(EMPTY_SNAPSHOT),

      record: () => {
        const { state, createdAt, finishedAt } = get();

        return state ? recordOf(state, createdAt, finishedAt) : null;
      },
    }),
    {
      name: 'dink-match-v1',
      version: 1,
      partialize: ({ state, past, createdAt, finishedAt, result, counted }): MatchSnapshot => ({
        state,
        past,
        createdAt,
        finishedAt,
        result,
        counted,
      }),
      // No older format exists, so data of another version is discarded.
      migrate: () => EMPTY_SNAPSHOT,
      merge: (saved, current) => ({ ...current, ...restoreSnapshot(saved) }),
      storage: safeStorage<MatchSnapshot>(),
    }
  )
);

/* ── Selectors for the screens around the court ────────────────────────── */

type Progress = Pick<MatchSnapshot, 'state' | 'finishedAt'>;

/** A match has been started and nobody has won it yet. */
export const selectHasLiveMatch = (s: Progress): boolean => s.state != null && s.finishedAt == null;

/** A rally has been played and the game is not over: ask before leaving. Read
 * from the match itself (`event` is null only before the first rally, and undo
 * restores that), because the undo stack is capped and can be lost. */
export const selectHasProgress = (s: Progress): boolean =>
  selectHasLiveMatch(s) && s.state?.event != null;

/** What a "Resume" card shows. `sides` and `score` are [bottom, top]. */
export interface LiveSummary {
  mode: Mode;
  target: Target;
  sides: [string, string];
  score: [number, number];
  servingTeam: TeamIdx;
  serverName: string;
}

export function liveSummaryOf(state: MatchState): LiveSummary {
  const side = (t: TeamIdx): string =>
    subjectName((state.names as (string | Pair)[])[t] as string | Pair);

  return {
    mode: state.mode,
    target: state.target,
    sides: [side(0), side(1)],
    score: state.score,
    servingTeam: state.mode === 'singles' ? state.server : state.serverD.team,
    serverName: serverNameOf(state),
  };
}

/** The unfinished match in brief, or null when there is none. */
export function useLiveSummary(): LiveSummary | null {
  const state = useMatchStore((s) => (selectHasLiveMatch(s) ? s.state : null));

  return useMemo(() => (state ? liveSummaryOf(state) : null), [state]);
}

/* ── Live view consumed by the scoreboard ──────────────────────────────── */
export interface MatchView extends CourtView {
  target: Target;
  winByTwo: boolean;
  event: ServeEvent | null;
  winner: TeamIdx | null;
  isOver: boolean;
  pointsPlayed: number;
  createdAt: number;
  finishedAt: number | null;
  canUndo: boolean;
  /** `selectHasProgress`: leaving or restarting should ask first. */
  hasProgress: boolean;
  setName: (idx: number, a: number | string, b?: string) => void;
  award: (winner: TeamIdx) => void;
  undo: () => void;
  reset: () => void;
}

/** Derive the scoreboard view from the live match state. */
export function useMatchView(): MatchView | null {
  const state = useMatchStore((s) => s.state);
  const past = useMatchStore((s) => s.past);
  const createdAt = useMatchStore((s) => s.createdAt);
  const finishedAt = useMatchStore((s) => s.finishedAt);
  const award = useMatchStore((s) => s.award);
  const undo = useMatchStore((s) => s.undo);
  const setName = useMatchStore((s) => s.setName);
  const reset = useMatchStore((s) => s.reset);

  return useMemo(() => {
    if (!state) return null;
    const winner = winnerOf(state.score, state.target, state.winByTwo);

    const servingSide: Court = servingSideOf(state);
    const servingPlayerIdx = state.mode === 'singles' ? 0 : state.serverPlayer;
    const servingPlayerName = serverNameOf(state);

    return {
      mode: state.mode,
      names: state.names,
      score: state.score,
      server: state.server,
      serverD: state.serverD,
      serverPlayer: state.serverPlayer,
      positions: state.positions,
      servingSide,
      servingPlayerIdx,
      servingPlayerName,
      target: state.target,
      winByTwo: state.winByTwo,
      event: state.event,
      winner,
      isOver: winner != null,
      pointsPlayed: state.score[0] + state.score[1],
      createdAt,
      finishedAt,
      canUndo: past.length > 0,
      hasProgress: selectHasProgress({ state, finishedAt }),
      setName,
      award,
      undo,
      reset,
    };
  }, [state, past, createdAt, finishedAt, award, undo, setName, reset]);
}
