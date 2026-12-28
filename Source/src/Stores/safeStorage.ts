/* safeStorage.ts — localStorage for the persisted stores, never throwing. A full
 * or blocked storage refuses writes; the app then carries on from memory, and
 * only what could not be written is lost on reload. */

import { createJSONStorage, type StateStorage } from 'zustand/middleware';

const guarded: StateStorage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Refused: the state in memory stays correct.
    }
  },
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Refused: nothing to recover.
    }
  },
};

export const safeStorage = <S>() => createJSONStorage<S>(() => guarded);
