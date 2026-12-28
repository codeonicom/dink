import { describe, expect, it } from 'vitest';

import { isGamePoint } from './call';

const standing = (score: [number, number], server: 0 | 1 = 0, winByTwo = true) => ({
  mode: 'singles' as const,
  server,
  serverD: { team: server, number: 1 as const },
  score,
  target: 11 as const,
  winByTwo,
  isOver: false,
});

describe('isGamePoint', () => {
  it('is true when the next serving point wins', () => {
    expect(isGamePoint(standing([10, 0]))).toBe(true);
    expect(isGamePoint(standing([3, 0]))).toBe(false);
  });

  it('follows win by two', () => {
    expect(isGamePoint(standing([10, 10]))).toBe(false);
    expect(isGamePoint(standing([11, 10]))).toBe(true);
    expect(isGamePoint(standing([10, 10], 0, false))).toBe(true);
  });

  it('is false for the side that cannot score', () => {
    expect(isGamePoint(standing([10, 3], 1))).toBe(false);
  });

  it('is false once the game is over', () => {
    expect(isGamePoint({ ...standing([11, 0]), isOver: true })).toBe(false);
  });
});
