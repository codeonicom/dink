/* scoringRules.test.ts — whole games scripted rally by rally from the official
 * side-out scoring rules, with every expectation written out by hand.
 *
 * Doubles: partners swap courts only when their own team scores on its serve,
 * the receiving team never swaps, a side-out gives the serve to whoever stands
 * in the new team's right court (server 1), their partner is server 2 and serves
 * from wherever they stand, and the first serving team has one server (0-0-2).
 * Singles: the server stands right on their own even score, left on odd. */

import { describe, expect, it } from 'vitest';

import type { DoublesNames, MatchState, Pair, TeamIdx } from '../Types/Game';
import { award, freshState, serverNameOf, servingSideOf, winnerOf } from './scoringEngine';

/** Rally winner, score (team 0 - team 1), server, server number, court side,
 * then each team's "right left" players after the rally. */
type DoublesRow = [TeamIdx, string, string, 1 | 2, 'right' | 'left', string, string];

const TEAMS: DoublesNames = [
  ['Ann', 'Bo'],
  ['Cy', 'Di'],
];

const seen = (s: MatchState) => ({
  score: s.score.join('-'),
  server: serverNameOf(s),
  number: s.serverD.number,
  side: servingSideOf(s),
  teams: s.positions.map((p, t) => p.map((i) => (s.names as DoublesNames)[t][i]).join(' ')),
});

function play(start: MatchState, rows: DoublesRow[]): MatchState {
  return rows.reduce((state, [winner, score, server, number, side, a, b], i) => {
    const next = award(state, winner);
    expect(seen(next), `rally ${i + 1}`).toEqual({ score, server, number, side, teams: [a, b] });

    return next;
  }, start);
}

const doubles = (servesFirst: TeamIdx = 0) =>
  freshState({ mode: 'doubles', names: TEAMS, target: 11, winByTwo: true, servesFirst });

describe('doubles by the official rules', () => {
  it('a full game where the bottom team serves first', () => {
    const start = doubles();
    expect(seen(start)).toEqual({
      score: '0-0',
      server: 'Ann',
      number: 2,
      side: 'right',
      teams: ['Ann Bo', 'Cy Di'],
    });

    const end = play(start, [
      [0, '1-0', 'Ann', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '2-0', 'Ann', 2, 'right', 'Ann Bo', 'Cy Di'],
      [0, '3-0', 'Ann', 2, 'left', 'Bo Ann', 'Cy Di'],
      [1, '3-0', 'Cy', 1, 'right', 'Bo Ann', 'Cy Di'], // 0-0-2 team has one server only
      [1, '3-1', 'Cy', 1, 'left', 'Bo Ann', 'Di Cy'],
      [0, '3-1', 'Di', 2, 'right', 'Bo Ann', 'Di Cy'], // second server, no swap
      [1, '3-2', 'Di', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '3-2', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'], // side-out at odd 3
      [1, '3-2', 'Ann', 2, 'left', 'Bo Ann', 'Cy Di'],
      [1, '3-2', 'Cy', 1, 'right', 'Bo Ann', 'Cy Di'], // side-out at even 2
      [0, '3-2', 'Di', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '3-2', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'],
      [0, '4-2', 'Bo', 1, 'left', 'Ann Bo', 'Cy Di'],
      [0, '5-2', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'],
      [1, '5-2', 'Ann', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '6-2', 'Ann', 2, 'right', 'Ann Bo', 'Cy Di'],
      [1, '6-2', 'Cy', 1, 'right', 'Ann Bo', 'Cy Di'],
      [1, '6-3', 'Cy', 1, 'left', 'Ann Bo', 'Di Cy'],
      [0, '6-3', 'Di', 2, 'right', 'Ann Bo', 'Di Cy'],
      [0, '6-3', 'Ann', 1, 'right', 'Ann Bo', 'Di Cy'], // side-out at even 6
      [1, '6-3', 'Bo', 2, 'left', 'Ann Bo', 'Di Cy'],
      [1, '6-3', 'Di', 1, 'right', 'Ann Bo', 'Di Cy'], // side-out at odd 3
      [1, '6-4', 'Di', 1, 'left', 'Ann Bo', 'Cy Di'],
      [0, '6-4', 'Cy', 2, 'right', 'Ann Bo', 'Cy Di'],
      [0, '6-4', 'Ann', 1, 'right', 'Ann Bo', 'Cy Di'],
      [0, '7-4', 'Ann', 1, 'left', 'Bo Ann', 'Cy Di'],
      [1, '7-4', 'Bo', 2, 'right', 'Bo Ann', 'Cy Di'],
      [1, '7-4', 'Cy', 1, 'right', 'Bo Ann', 'Cy Di'], // side-out at even 4
      [0, '7-4', 'Di', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '7-4', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'], // side-out at odd 7
      [0, '8-4', 'Bo', 1, 'left', 'Ann Bo', 'Cy Di'],
      [0, '9-4', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'],
      [0, '10-4', 'Bo', 1, 'left', 'Ann Bo', 'Cy Di'],
      [0, '11-4', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'],
    ]);

    expect(winnerOf(end.score, end.target, end.winByTwo)).toBe(0);
  });

  it('a game where the top team serves first', () => {
    const start = doubles(1);
    expect(seen(start)).toEqual({
      score: '0-0',
      server: 'Cy',
      number: 2,
      side: 'right',
      teams: ['Ann Bo', 'Cy Di'],
    });

    play(start, [
      [0, '0-0', 'Ann', 1, 'right', 'Ann Bo', 'Cy Di'],
      [0, '1-0', 'Ann', 1, 'left', 'Bo Ann', 'Cy Di'],
      [1, '1-0', 'Bo', 2, 'right', 'Bo Ann', 'Cy Di'],
      [1, '1-0', 'Cy', 1, 'right', 'Bo Ann', 'Cy Di'],
      [1, '1-1', 'Cy', 1, 'left', 'Bo Ann', 'Di Cy'],
      [1, '1-2', 'Cy', 1, 'right', 'Bo Ann', 'Cy Di'],
      [1, '1-3', 'Cy', 1, 'left', 'Bo Ann', 'Di Cy'],
      [0, '1-3', 'Di', 2, 'right', 'Bo Ann', 'Di Cy'],
      [1, '1-4', 'Di', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '1-4', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'], // side-out at odd 1
      [1, '1-4', 'Ann', 2, 'left', 'Bo Ann', 'Cy Di'],
      [1, '1-4', 'Cy', 1, 'right', 'Bo Ann', 'Cy Di'],
      [0, '1-4', 'Di', 2, 'left', 'Bo Ann', 'Cy Di'],
      [0, '1-4', 'Bo', 1, 'right', 'Bo Ann', 'Cy Di'],
      [0, '2-4', 'Bo', 1, 'left', 'Ann Bo', 'Cy Di'],
      [1, '2-4', 'Ann', 2, 'right', 'Ann Bo', 'Cy Di'],
      [1, '2-4', 'Cy', 1, 'right', 'Ann Bo', 'Cy Di'],
      [1, '2-5', 'Cy', 1, 'left', 'Ann Bo', 'Di Cy'],
      [0, '2-5', 'Di', 2, 'right', 'Ann Bo', 'Di Cy'],
      [0, '2-5', 'Ann', 1, 'right', 'Ann Bo', 'Di Cy'], // side-out at even 2
      [1, '2-5', 'Bo', 2, 'left', 'Ann Bo', 'Di Cy'],
      [1, '2-5', 'Di', 1, 'right', 'Ann Bo', 'Di Cy'], // side-out at odd 5
      [0, '2-5', 'Cy', 2, 'left', 'Ann Bo', 'Di Cy'],
      [0, '2-5', 'Ann', 1, 'right', 'Ann Bo', 'Di Cy'],
    ]);
  });
});

describe('singles by the official rules', () => {
  it.each([0, 1] as const)('side follows the server’s own score (team %i first)', (first) => {
    const names: Pair = ['Ann', 'Cy'];
    let s = freshState({
      mode: 'singles',
      names,
      target: 11,
      winByTwo: true,
      servesFirst: first,
    });
    expect([serverNameOf(s), servingSideOf(s)]).toEqual([names[first], 'right']);

    const other = (1 - first) as TeamIdx;
    const [me, them] = [names[first], names[other]];
    const points = (mine: number, theirs: number) =>
      first === 0 ? [mine, theirs] : [theirs, mine];
    const rallies: [TeamIdx, number, number, string, 'right' | 'left'][] = [
      [first, 1, 0, me, 'left'],
      [first, 2, 0, me, 'right'],
      [first, 3, 0, me, 'left'],
      [other, 3, 0, them, 'right'],
      [other, 3, 1, them, 'left'],
      [first, 3, 1, me, 'left'],
      [first, 4, 1, me, 'right'],
      [other, 4, 1, them, 'left'],
      [other, 4, 2, them, 'right'],
      [first, 4, 2, me, 'right'],
    ];
    rallies.forEach(([winner, mine, theirs, server, side], i) => {
      s = award(s, winner);
      expect([s.score, serverNameOf(s), servingSideOf(s)], `rally ${i + 1}`).toEqual([
        points(mine, theirs),
        server,
        side,
      ]);
    });
  });
});
