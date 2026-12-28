/* call.ts — what the board says about the score: game point, and the spoken
 * sentence for each rally. Pure, so it is tested without the court. */

import type { MatchView } from '../../../Stores/useMatchStore';
import type { DoublesNames, Pair, TeamIdx } from '../../../Types/Game';
import { winnerOf } from '../../../Utils/scoringEngine';
import { sentence, type Subject, subjectName } from '../../../Utils/wording';

/** A side as a sentence subject: one name, or the pair. */
export function sideOf(m: Pick<MatchView, 'names'>, team: TeamIdx): Subject {
  return (m.names as Pair | DoublesNames)[team];
}

export const servingTeamOf = (m: Pick<MatchView, 'mode' | 'server' | 'serverD'>): TeamIdx =>
  m.mode === 'singles' ? m.server : m.serverD.team;

type Standing = Pick<
  MatchView,
  'mode' | 'server' | 'serverD' | 'score' | 'target' | 'winByTwo' | 'isOver'
>;

/** The serving side wins the game if it takes the next rally. Only the server can score. */
export function isGamePoint(m: Standing): boolean {
  if (m.isOver) return false;
  const team = servingTeamOf(m);
  const next = m.score.map((v, i) => (i === team ? v + 1 : v)) as [number, number];

  return winnerOf(next, m.target, m.winByTwo) === team;
}

const RALLY_LEAD = { point: 'Point.', sideout: 'Side out.', second: 'Second serve.' };

/** "Riley serves. Riley 3, You 2." with the serving side first, as the call is. */
function standing(m: MatchView): string {
  const team = servingTeamOf(m);
  const other = (1 - team) as TeamIdx;
  const side = (t: TeamIdx) => `${subjectName(sideOf(m, t))} ${m.score[t]}`;
  const point = isGamePoint(m) ? ' Game point.' : '';

  return `${sentence(m.servingPlayerName, 'serve')}. ${side(team)}, ${side(other)}.${point}`;
}

/** What a screen reader hears after a rally, or after one is taken back. */
export function spoken(m: MatchView, undone: boolean): string {
  if (undone) return `Undone. ${standing(m)}`;
  if (m.winner != null) {
    const loser = (1 - m.winner) as TeamIdx;

    return `Game. ${sentence(sideOf(m, m.winner), 'win')}, ${m.score[m.winner]} to ${m.score[loser]}.`;
  }

  return `${RALLY_LEAD[m.event?.kind ?? 'point']} ${standing(m)}`;
}
