/* useScreenHistory.ts — screens held in state, mirrored in browser history so the
 * device's back button or gesture moves between them.
 *
 * Home is the root entry and every other screen sits one above it, so back
 * always returns Home; a screen opened over another (Settings during a match)
 * sits one higher and back returns to it. */

import { useCallback, useEffect, useRef, useState } from 'react';

/** What a history entry remembers: its screen, and how far above Home it sits. */
export interface HistoryEntry<S> {
  screen: S;
  depth: number;
}

/** Returns true when it handled the back press, so the screen must stay. */
type BackGuard = () => boolean;

let backGuard: BackGuard | null = null;

/** Let the current screen intercept the back button while it is mounted. */
export function useBackGuard(guard: BackGuard): void {
  const latest = useRef(guard);
  useEffect(() => {
    latest.current = guard;
  });
  useEffect(() => {
    const own: BackGuard = () => latest.current();
    backGuard = own;

    return () => {
      if (backGuard === own) backGuard = null;
    };
  }, []);
}

function readEntry<S>(): HistoryEntry<S> | null {
  return (window.history.state?.dink as HistoryEntry<S> | undefined) ?? null;
}

function writeEntry<S>(how: 'push' | 'replace', entry: HistoryEntry<S>): void {
  const state = { ...window.history.state, dink: entry };
  if (how === 'push') window.history.pushState(state, '');
  else window.history.replaceState(state, '');
}

export interface ScreenHistory<S> {
  screen: S;
  /** Go to a screen: Home unwinds to the root, anything else replaces the current
   * screen (or goes on top of Home). */
  go: (next: S) => void;
  /** Open a screen over the current one, so `back` returns here. */
  open: (next: S) => void;
  /** Return to whatever is underneath. */
  back: () => void;
}

/** `initial` is given the entry a reload landed on, or null on a fresh visit.
 * Past the usual function length because one hook owns the history entries. */
export function useScreenHistory<S extends string>(
  home: S,
  initial: (entry: HistoryEntry<S> | null) => S
): ScreenHistory<S> {
  const [screen, setScreen] = useState<S>(() => initial(readEntry<S>()));
  const current = useRef(screen);
  /** Set while the app itself is stepping back, which no guard should stop. */
  const leaving = useRef(false);

  const show = useCallback((next: S) => {
    current.current = next;
    setScreen(next);
  }, []);

  // Line the history up with the first screen shown, keeping Home underneath it.
  useEffect(() => {
    if (leaving.current) return;
    const depth = readEntry<S>()?.depth ?? 0;
    if (current.current === home && depth > 0) {
      // A reload ended up Home: unwind, or the first back press would do nothing.
      leaving.current = true;
      window.history.go(-depth);
    } else if (current.current !== home && depth === 0) {
      writeEntry('replace', { screen: home, depth: 0 });
      writeEntry('push', { screen: current.current, depth: 1 });
    } else {
      writeEntry('replace', { screen: current.current, depth });
    }
  }, [home]);

  useEffect(() => {
    const onPop = () => {
      const entry = readEntry<S>();
      const next = entry?.screen ?? home;
      const own = leaving.current;
      leaving.current = false;
      if (own && current.current === home) {
        writeEntry('replace', { screen: home, depth: 0 });

        return;
      }
      if (!own && next !== current.current && backGuard?.()) {
        writeEntry('push', { screen: current.current, depth: (entry?.depth ?? 0) + 1 });

        return;
      }
      show(next);
    };
    window.addEventListener('popstate', onPop);

    return () => window.removeEventListener('popstate', onPop);
  }, [home, show]);

  const go = useCallback(
    (next: S) => {
      if (leaving.current) return;
      const depth = readEntry<S>()?.depth ?? 0;
      if (next === home && depth > 0) {
        leaving.current = true;
        window.history.go(-depth);
      } else {
        const push = depth === 0 && next !== home;
        writeEntry(push ? 'push' : 'replace', { screen: next, depth: push ? 1 : depth });
      }
      show(next);
    },
    [home, show]
  );

  const open = useCallback(
    (next: S) => {
      writeEntry('push', { screen: next, depth: (readEntry<S>()?.depth ?? 0) + 1 });
      show(next);
    },
    [show]
  );

  const back = useCallback(() => {
    if (leaving.current) return;
    if (!readEntry<S>()?.depth) {
      go(home);

      return;
    }
    leaving.current = true;
    window.history.back();
  }, [go, home]);

  return { screen, go, open, back };
}
