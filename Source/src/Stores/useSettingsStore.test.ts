import { describe, expect, it } from 'vitest';

import { clearPrefilledNames, useSettingsStore } from './useSettingsStore';

describe('player name defaults', () => {
  it('start empty', () => {
    expect(useSettingsStore.getInitialState().singlesNames).toEqual(['', '']);
  });

  it('clears stored prefilled names from their slots and keeps real ones', async () => {
    localStorage.setItem(
      'dink-settings-v1',
      JSON.stringify({
        version: 0,
        state: {
          target: 15,
          singlesNames: ['You', 'Riley'],
          doublesNames: [
            ['Sam', 'Sam'],
            ['Theo', 'Kim'],
          ],
        },
      })
    );
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState()).toMatchObject({
      target: 15,
      singlesNames: ['You', ''],
      doublesNames: [
        ['Sam', ''],
        ['', 'Kim'],
      ],
    });
  });

  it('leaves absent fields alone', () => {
    expect(clearPrefilledNames({ target: 21 })).toEqual({ target: 21 });
  });
});
