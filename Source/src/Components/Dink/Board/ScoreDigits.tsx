/* ScoreDigits.tsx — the two big score numbers, one per half; the serving side's
 * is bright. They shrink to fit a short or narrow court. */

import type { CSSProperties } from 'react';

import type { MatchView } from '../../../Stores/useMatchStore';
import type { TeamIdx } from '../../../Types/Game';
import type { Skin } from '../skins';
import { servingTeamOf } from './call';

/** How long the number takes to pop at the default speed, in ms. */
const NUMBER_POP_MS = 520;

export function ScoreDigits({ m, sk, speed }: { m: MatchView; sk: Skin; speed: number }) {
  const serverTeam = servingTeamOf(m);
  const size = m.mode === 'singles' ? sk.score.size : sk.score.sizeD;

  return (
    <>
      {([1, 0] as TeamIdx[]).map((team) => (
        <div
          key={team}
          className={`dink-score dink-score-${team === 1 ? 'top' : 'bottom'}`}
          style={
            {
              position: 'absolute',
              left: 0,
              right: 0,
              [team === 1 ? 'top' : 'bottom']: 0,
              height: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            } as CSSProperties
          }
        >
          <div
            key={m.score[team]}
            data-fxnum
            style={{
              fontSize: `min(${size}px, 30cqh, 38cqw, var(--score-room, ${size}px))`,
              fontWeight: sk.score.weight,
              lineHeight: 0.85,
              color: serverTeam === team ? sk.score.servColor : sk.score.dimColor,
              fontFamily: sk.score.font,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: sk.score.letter,
              textShadow: serverTeam === team ? sk.score.shadowServ : sk.score.shadowDim,
              animation: `fxNumPop ${Math.round(NUMBER_POP_MS * speed)}ms cubic-bezier(.3,1.18,.4,1) both`,
            }}
          >
            {m.score[team]}
          </div>
        </div>
      ))}
    </>
  );
}
