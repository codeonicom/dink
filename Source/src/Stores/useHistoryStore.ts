import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { MatchNames, MatchRecord, RosterEntry } from '../Types/Game';
import { foldRoster, unfoldRoster, withoutPlayer } from '../Utils/roster';
import { safeStorage } from './safeStorage';

/** How many finished matches are shown; older ones drop off. The store holds one
 * more, so undoing the newest win restores exactly what was there before. */
export const HISTORY_LIMIT = 50;

/** The names a match added to the player list, as they were then. */
interface Added {
  id: string;
  names: MatchNames;
}

interface HistoryStore {
  matches: MatchRecord[];
  roster: RosterEntry[];
  /** The newest match's additions, for taking back if it is undone. */
  lastAdded: Added | null;
  /** Record a finished match (also folds its players into the roster). */
  addMatch: (rec: MatchRecord) => void;
  clearMatches: () => void;
  /** Remove one match record (its winning point was undone) and what it added to
   * the player list. */
  removeMatch: (id: string) => void;
  /** Correct the names on a saved match. The player list is left alone: names are
   * typed a letter at a time. */
  renameMatch: (id: string, names: MatchNames) => void;
  /** Forget one remembered player (case-insensitive). */
  removePlayer: (name: string) => void;
  /** Forget every remembered player. */
  clearPlayers: () => void;
  /** True once the player list has been backfilled or edited by hand. */
  rosterSeeded: boolean;
  /** Fold a set of names into the roster (used when starting a match). */
  rememberPlayers: (names: MatchNames) => void;
  /** One-time backfill of the roster from past matches (oldest first). */
  seedRoster: () => void;
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      matches: [],
      roster: [],
      rosterSeeded: false,
      lastAdded: null,

      addMatch: (rec) =>
        set((s) => ({
          matches: [rec, ...s.matches].slice(0, HISTORY_LIMIT + 1),
          roster: foldRoster(s.roster, rec.names, Date.now()),
          lastAdded: { id: rec.id, names: rec.names },
        })),

      clearMatches: () => set({ matches: [] }),

      removeMatch: (id) =>
        set((s) => ({
          matches: s.matches.filter((m) => m.id !== id),
          ...(s.lastAdded?.id === id && {
            roster: unfoldRoster(s.roster, s.lastAdded.names),
            lastAdded: null,
          }),
        })),

      renameMatch: (id, names) =>
        set((s) => ({ matches: s.matches.map((m) => (m.id === id ? { ...m, names } : m)) })),

      removePlayer: (name) =>
        set((s) => ({ roster: withoutPlayer(s.roster, name), rosterSeeded: true })),

      clearPlayers: () => set({ roster: [], rosterSeeded: true }),

      rememberPlayers: (names) => set((s) => ({ roster: foldRoster(s.roster, names, Date.now()) })),

      seedRoster: () => {
        const { roster, matches, rosterSeeded } = get();
        if (rosterSeeded || roster.length) return;
        let next: RosterEntry[] = [];
        // Oldest first so recency builds up correctly.
        [...matches].reverse().forEach((r) => {
          next = foldRoster(next, r.names, r.date);
        });
        set({ roster: next, rosterSeeded: true });
      },
    }),
    { name: 'dink-history-v1', storage: safeStorage() }
  )
);
