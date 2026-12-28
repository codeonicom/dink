/* MatchRow.tsx — a finished-match summary (Home + History): one line per side,
 * winner first. A button when it leads somewhere, plain content otherwise. */

import type { MatchRecord, TeamIdx } from '../../../Types/Game';
import { fmtDate, recName } from '../format';
import { accent, CARD_STYLE, T } from '../theme';
import { Card, Icon } from '../UiKit';

/** Width kept for the winner's tick, so both names line up. */
const MARK_WIDTH = 18;

interface MatchRowProps {
  rec: MatchRecord;
  onClick?: () => void;
}
export function MatchRow({ rec, onClick }: MatchRowProps) {
  const w = rec.winner;
  const l = (1 - w) as TeamIdx;
  const body = (
    <>
      <SideLine name={recName(rec, w)} score={rec.score[w]} won />
      <SideLine name={recName(rec, l)} score={rec.score[l]} />
      <span
        style={{
          display: 'block',
          fontFamily: T.body,
          fontSize: 12.5,
          color: T.muted,
          marginTop: 4,
          paddingLeft: MARK_WIDTH,
        }}
      >
        {rec.mode === 'singles' ? 'Singles' : 'Doubles'} · {fmtDate(rec.date)}
      </span>
    </>
  );

  if (!onClick) return <Card style={{ padding: 14 }}>{body}</Card>;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...CARD_STYLE,
        display: 'block',
        width: '100%',
        padding: 14,
        textAlign: 'left',
        cursor: 'pointer',
      }}
    >
      {body}
    </button>
  );
}

function SideLine({ name, score, won }: { name: string; score: number; won?: boolean }) {
  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        textAlign: 'left',
        fontFamily: T.display,
        fontWeight: won ? 800 : 600,
        fontSize: 14.5,
        color: won ? T.ink : T.muted,
      }}
    >
      <span style={{ width: MARK_WIDTH, flexShrink: 0, color: accent }}>
        {won && (
          <>
            {Icon.check({ s: 13 })}
            <span className="dink-sr-only">Winner: </span>
          </>
        )}
      </span>
      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{name}</span>
      <span style={{ fontSize: 18, paddingLeft: 10, fontVariantNumeric: 'tabular-nums' }}>
        {score}
      </span>
    </span>
  );
}
