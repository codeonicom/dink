/* ResumeCard.tsx — Home's way back into the unfinished match. */

import type { LiveSummary } from '../../../Stores/useMatchStore';
import { sentence } from '../../../Utils/wording';
import { accent, accentInk, T } from '../theme';

interface ResumeCardProps {
  live: LiveSummary;
  onResume: () => void;
}
export function ResumeCard({ live, onResume }: ResumeCardProps) {
  const format = live.mode === 'singles' ? 'Singles' : 'Doubles';

  return (
    <button
      type="button"
      className="dink-btn"
      onClick={onResume}
      style={{
        width: '100%',
        border: 0,
        borderRadius: 20,
        padding: '16px 18px',
        cursor: 'pointer',
        textAlign: 'left',
        background: accent,
        color: accentInk,
        fontFamily: T.display,
        boxShadow: '0 6px 0 rgba(20,24,26,.14)',
      }}
    >
      <span style={{ display: 'block', fontWeight: 900, fontSize: 19, marginBottom: 8 }}>
        Resume match
      </span>
      {live.sides.map((side, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span
            style={{
              flex: 1,
              minWidth: 0,
              fontWeight: 700,
              fontSize: 15,
              overflowWrap: 'anywhere',
            }}
          >
            {side}
          </span>
          <span style={{ fontWeight: 900, fontSize: 24, fontVariantNumeric: 'tabular-nums' }}>
            {live.score[i]}
          </span>
        </span>
      ))}
      <span
        style={{
          display: 'block',
          marginTop: 8,
          fontFamily: T.body,
          fontWeight: 700,
          fontSize: 13,
        }}
      >
        {sentence(live.serverName, 'serve')} · {format} to {live.target}
      </span>
    </button>
  );
}
