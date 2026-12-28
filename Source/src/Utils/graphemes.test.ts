import { afterEach, describe, expect, it, vi } from 'vitest';

import { clipText, graphemes, initialOf } from './graphemes';

const FAMILY = '👨‍👩‍👧';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('cutting names', () => {
  it('keeps an emoji at the limit whole', () => {
    expect(clipText('abcdefghijklmnopq🎾', 18)).toBe('abcdefghijklmnopq🎾');
    expect(clipText('abcdefghijklmnopqr🎾', 18)).toBe('abcdefghijklmnopqr');
    expect(clipText(`ab${FAMILY}cd`, 3)).toBe(`ab${FAMILY}`);
  });

  it('takes a whole character as the initial', () => {
    expect(initialOf(' sam ')).toBe('S');
    expect(initialOf('🎾 Ann')).toBe('🎾');
    expect(initialOf(`${FAMILY} Lee`)).toBe(FAMILY);
    expect(initialOf('   ')).toBe('·');
  });

  it('falls back to code points without Intl.Segmenter', () => {
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    expect(graphemes('a🎾')).toEqual(['a', '🎾']);
  });
});
