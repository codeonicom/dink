import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type {
  AccentKey,
  DoublesNames,
  Mode,
  Pair,
  PaperAccentKey,
  SkinId,
  Speed,
  Target,
} from '../Types/Game';
import { safeStorage } from './safeStorage';

export interface Settings {
  accent: AccentKey;
  paperAccent: PaperAccentKey;
  courtStyle: SkinId;
  speed: Speed;
  target: Target;
  winByTwo: boolean;
  lastMode: Mode;
  singlesNames: Pair;
  doublesNames: DoublesNames;
}

interface SettingsStore extends Settings {
  update: (patch: Partial<Settings>) => void;
}

const DEFAULTS: Settings = {
  accent: 'green',
  paperAccent: 'rust',
  courtStyle: 'court',
  speed: 'default',
  target: 11,
  winByTwo: true,
  lastMode: 'singles',
  singlesNames: ['', ''],
  doublesNames: [
    ['', ''],
    ['', ''],
  ],
};

/** Stored names that were once prefilled defaults, not real players: each is
 * cleared only from the slot it was prefilled in. */
export function clearPrefilledNames(saved: Partial<Settings>): Partial<Settings> {
  const drop = (name: string, prefilled: string): string => (name === prefilled ? '' : name);
  const { singlesNames: s, doublesNames: d } = saved;

  return {
    ...saved,
    ...(s && { singlesNames: [s[0], drop(s[1], 'Riley')] as Pair }),
    ...(d && {
      doublesNames: [
        [d[0][0], drop(d[0][1], 'Sam')],
        [drop(d[1][0], 'Theo'), drop(d[1][1], 'Mara')],
      ] as DoublesNames,
    }),
  };
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      update: (patch) => set(patch),
    }),
    {
      name: 'dink-settings-v1',
      storage: safeStorage(),
      version: 1,
      migrate: (saved, version) =>
        (version < 1 ? clearPrefilledNames(saved as Partial<Settings>) : saved) as SettingsStore,
    }
  )
);
