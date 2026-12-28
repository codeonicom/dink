/* BoardFooter.tsx — the bar within thumb reach: Undo, See result once the game is
 * won, and what the game is played to. */

import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { MatchView } from '../../../Stores/useMatchStore';
import type { Skin } from '../skins';

/** Height of the bottom-bar buttons, in px. */
const BAR_BUTTON_HEIGHT = 52;

/** How long "See result" ignores input after the winning point, so a double tap
 * on the court cannot also commit the game. */
export const RESULT_ARM_MS = 600;

interface BoardFooterProps {
  m: MatchView;
  sk: Skin;
  onFinish: () => void;
}
export function BoardFooter({ m, sk, onFinish }: BoardFooterProps) {
  // Undo leads during play; once the game is won, "See result" does.
  const undoBg = m.isOver ? sk.header.plainBg : sk.header.filledBg;
  const undoInk = m.isOver ? sk.header.plainInk : sk.header.filledInk;
  const rules = `${m.mode === 'singles' ? 'Singles' : 'Doubles'} · To ${m.target}${
    m.winByTwo ? ' · win by 2' : ''
  }`;
  const line: CSSProperties = {
    margin: 0,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 1.35,
    fontStyle: sk.footer.italic ? 'italic' : 'normal',
    fontFamily: sk.footer.font,
    color: sk.footer.color,
    fontWeight: 600,
    textWrap: 'balance',
  };

  return (
    <footer className="dink-board-foot">
      <div className="dink-board-actions">
        <button
          onClick={m.undo}
          disabled={!m.canUndo}
          className="dink-btn"
          style={{
            ...barButton(undoBg, undoInk),
            boxShadow: sk.header.btnShadow,
            opacity: m.canUndo ? 1 : 0.42,
            cursor: m.canUndo ? 'pointer' : 'default',
          }}
        >
          <span aria-hidden="true" style={{ fontSize: 20, lineHeight: 1 }}>
            ↺
          </span>
          Undo
        </button>
        {m.isOver && <ResultButton sk={sk} onFinish={onFinish} />}
      </div>
      <p style={{ ...line, fontWeight: 800 }}>{rules}</p>
      <p style={line}>
        {m.isOver ? 'Game over' : 'Tap a half to score. Tap the score call for who serves.'}
      </p>
    </footer>
  );
}

function ResultButton({ sk, onFinish }: { sk: Skin; onFinish: () => void }) {
  const [armed, setArmed] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), RESULT_ARM_MS);

    return () => clearTimeout(timer);
  }, []);
  // The court is disabled now, so keyboard focus would otherwise be lost.
  useEffect(() => {
    if (armed) ref.current?.focus();
  }, [armed]);

  return (
    <button
      ref={ref}
      onClick={() => armed && onFinish()}
      aria-disabled={!armed}
      className="dink-btn"
      style={{ ...barButton(sk.accent, sk.accentInk), opacity: armed ? 1 : 0.6 }}
    >
      See result →
    </button>
  );
}

function barButton(bg: string, ink: string): CSSProperties {
  return {
    flex: 1,
    minHeight: BAR_BUTTON_HEIGHT,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    border: 0,
    borderRadius: 999,
    cursor: 'pointer',
    fontFamily: '"Bricolage Grotesque", system-ui',
    fontWeight: 800,
    fontSize: 16,
    background: bg,
    color: ink,
  };
}
