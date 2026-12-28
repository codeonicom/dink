/* Complete.tsx — match-complete celebration: winner, final score, quick stats. */

import type { ReactNode } from 'react';

import type { MatchRecord, Pair, TeamIdx } from '../../../Types/Game';
import { subjectName, verbFor } from '../../../Utils/wording';
import { Paddle } from '../Atoms';
import { fmtDur } from '../format';
import { accent, accentInk, HIT_SIZE, T } from '../theme';
import { Btn } from '../UiKit';

/** The result screen is dark in every style, so its text is white at these strengths. */
const WHITE_DIM = 'rgba(255,255,255,.75)';
const WHITE_LOSER = 'rgba(255,255,255,.72)';
const WHITE_EDGE = 'rgba(255,255,255,.6)';
/** Share of accent in the glow; more of it washes out the text over a pale accent. */
const GLOW_PERCENT = 20;

/** The style's score type, so Paper keeps its serif here too. */
interface ScoreType {
  font: string;
  weight: number;
}

interface CompleteScreenProps {
  rec: MatchRecord;
  scoreType: ScoreType;
  onRematch: () => void;
  onNew: () => void;
  onHome: () => void;
  /** Take back the winning point and return to the court. */
  onUndoLast: () => void;
}
export function CompleteScreen({
  rec,
  scoreType,
  onRematch,
  onNew,
  onHome,
  onUndoLast,
}: CompleteScreenProps) {
  return (
    <div
      className="dink-screen"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        background: T.celebrate,
        animation: 'screenIn .34s cubic-bezier(.25,1,.4,1) both',
        overflow: 'hidden',
      }}
    >
      {/* celebratory court glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -120,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 460,
          height: 460,
          borderRadius: '50%',
          pointerEvents: 'none',
          background: `radial-gradient(circle, color-mix(in srgb, ${accent} ${GLOW_PERCENT}%, transparent) 0%, transparent 65%)`,
        }}
      />
      <main
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding:
            'max(20px, env(safe-area-inset-top)) 24px max(26px, env(safe-area-inset-bottom))',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <Result rec={rec} scoreType={scoreType} />
        <Actions onRematch={onRematch} onNew={onNew} onHome={onHome} onUndoLast={onUndoLast} />
      </main>
    </div>
  );
}

// Long because it is one centred column, mostly inline styles.
function Result({ rec, scoreType }: { rec: MatchRecord; scoreType: ScoreType }) {
  const duration = fmtDur(rec.durationMs);
  const w = rec.winner;
  const l = (1 - w) as TeamIdx;
  const who = (rec.names as (string | Pair)[])[w];

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <div
        style={{
          fontFamily: T.display,
          fontWeight: 800,
          fontSize: 12.5,
          letterSpacing: '.2em',
          textTransform: 'uppercase',
          color: T.highlight,
          marginBottom: 4,
        }}
      >
        Final · {rec.mode === 'singles' ? 'Singles' : 'Doubles'}
      </div>
      <div
        style={{
          width: 70,
          height: 70,
          borderRadius: 22,
          background: accent,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 8,
          boxShadow: '0 10px 30px rgba(0,0,0,.4)',
          animation: 'dinkPop .5s cubic-bezier(.3,1.3,.5,1) both',
        }}
      >
        <Paddle size={30} color={accentInk} />
      </div>
      <h1 style={{ textAlign: 'center' }}>
        <span
          style={{
            display: 'block',
            fontFamily: T.display,
            fontWeight: 900,
            fontSize: 30,
            color: '#fff',
            lineHeight: 1.06,
            letterSpacing: '-0.01em',
            textWrap: 'balance',
            marginBottom: 6,
          }}
        >
          {subjectName(who)}{' '}
        </span>
        <span style={{ fontFamily: T.body, fontWeight: 600, fontSize: 15, color: WHITE_DIM }}>
          {verbFor(who, 'take')} the game
        </span>
      </h1>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, margin: '22px 0 6px' }}>
        <ScorePill v={rec.score[w]} type={scoreType} active />
        <span
          style={{
            fontFamily: T.display,
            fontWeight: 800,
            fontSize: 22,
            color: WHITE_EDGE,
            paddingBottom: 14,
          }}
        >
          –
        </span>
        <ScorePill v={rec.score[l]} type={scoreType} />
      </div>
      <div style={{ display: 'flex', gap: 22, marginTop: 12 }}>
        <Stat label="Points" value={rec.score[0] + rec.score[1]} />
        {duration && <Stat label="Duration" value={duration} />}
        <Stat label="Game to" value={rec.target} />
      </div>
    </div>
  );
}

type ActionsProps = Pick<CompleteScreenProps, 'onRematch' | 'onNew' | 'onHome' | 'onUndoLast'>;

function Actions({ onRematch, onNew, onHome, onUndoLast }: ActionsProps) {
  const ghost = { color: '#fff', borderColor: WHITE_EDGE };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
      <Btn onClick={onRematch} style={{ fontSize: 16 }}>
        Rematch
      </Btn>
      <div style={{ display: 'flex', gap: 10 }}>
        <Btn kind="ghost" onClick={onNew} style={ghost}>
          New match
        </Btn>
        <Btn kind="ghost" onClick={onHome} style={ghost}>
          Home
        </Btn>
      </div>
      <button
        type="button"
        onClick={onUndoLast}
        style={{
          background: 'none',
          border: 0,
          cursor: 'pointer',
          minHeight: HIT_SIZE,
          fontFamily: T.body,
          fontWeight: 600,
          fontSize: 13.5,
          color: WHITE_DIM,
          textDecoration: 'underline',
          textUnderlineOffset: 3,
        }}
      >
        Not right? Undo last point
      </button>
    </div>
  );
}

function ScorePill({ v, type, active }: { v: number; type: ScoreType; active?: boolean }) {
  return (
    <div
      style={{
        fontFamily: type.font,
        fontWeight: type.weight,
        fontVariantNumeric: 'tabular-nums',
        fontSize: 76,
        lineHeight: 0.9,
        color: active ? '#fff' : WHITE_LOSER,
        animation: 'dinkPop .55s cubic-bezier(.3,1.3,.5,1) both',
      }}
    >
      {v}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          fontFamily: T.display,
          fontWeight: 900,
          fontSize: 18,
          color: '#fff',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: T.body,
          fontWeight: 600,
          fontSize: 11,
          letterSpacing: '.08em',
          textTransform: 'uppercase',
          color: WHITE_DIM,
          marginTop: 2,
        }}
      >
        {label}
      </div>
    </div>
  );
}
