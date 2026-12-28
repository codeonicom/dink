import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MatchRecord } from '../../Types/Game';
import { fmtDate, fmtDur, MAX_SHOWN_DURATION_MS, recName } from './format';

describe('fmtDur', () => {
  it('shows at least one minute', () => {
    expect(fmtDur(0)).toBe('1 min');
    expect(fmtDur(20_000)).toBe('1 min');
  });

  it('rounds to the nearest minute below an hour', () => {
    expect(fmtDur(89_000)).toBe('1 min');
    expect(fmtDur(90_000)).toBe('2 min');
    expect(fmtDur(59 * 60_000)).toBe('59 min');
  });

  it('switches to hours and minutes from sixty minutes', () => {
    expect(fmtDur(60 * 60_000)).toBe('1h 0m');
    expect(fmtDur(125 * 60_000)).toBe('2h 5m');
  });

  it('shows nothing for a match left open far longer than a game lasts', () => {
    expect(fmtDur(MAX_SHOWN_DURATION_MS)).toBe('4h 0m');
    expect(fmtDur(MAX_SHOWN_DURATION_MS + 1)).toBeNull();
  });
});

describe('fmtDate', () => {
  const now = new Date(2026, 5, 15, 14, 30); // Monday 15 June 2026, local time
  const daysAgo = (n: number) => new Date(2026, 5, 15 - n, 23, 59).getTime();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('says Today and Yesterday by calendar day, not by 24-hour distance', () => {
    expect(fmtDate(new Date(2026, 5, 15, 0, 1).getTime())).toBe('Today');
    expect(fmtDate(daysAgo(1))).toBe('Yesterday');
  });

  it('uses the weekday name up to six days back', () => {
    const expected = new Date(2026, 5, 12).toLocaleDateString(undefined, { weekday: 'long' });
    expect(fmtDate(daysAgo(3))).toBe(expected);
    expect(fmtDate(daysAgo(6))).toBe(
      new Date(2026, 5, 9).toLocaleDateString(undefined, { weekday: 'long' })
    );
  });

  it('uses month and day from a week back', () => {
    const expected = new Date(2026, 5, 8).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    expect(fmtDate(daysAgo(7))).toBe(expected);
  });
});

describe('recName', () => {
  const base = { id: 'x', score: [11, 5], winner: 0, target: 11, durationMs: 1, date: 1 };

  it('returns the singles player name for a team', () => {
    const rec = { ...base, mode: 'singles', names: ['You', 'Riley'] } as MatchRecord;
    expect(recName(rec, 0)).toBe('You');
    expect(recName(rec, 1)).toBe('Riley');
  });

  it('joins doubles partners with an ampersand', () => {
    const rec = {
      ...base,
      mode: 'doubles',
      names: [
        ['You', 'Sam'],
        ['Theo', 'Mara'],
      ],
    } as MatchRecord;
    expect(recName(rec, 0)).toBe('You & Sam');
    expect(recName(rec, 1)).toBe('Theo & Mara');
  });
});
