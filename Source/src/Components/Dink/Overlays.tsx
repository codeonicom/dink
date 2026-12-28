/* Overlays.tsx — what sits over the court: the win overlay, the shared dialog
 * shell, and the leave / new-match confirmation. */

import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { useModal } from '../../Hooks/useModal';
import type { MatchView } from '../../Stores/useMatchStore';
import type { TeamIdx } from '../../Types/Game';
import { subjectName, verbFor } from '../../Utils/wording';
import { sideOf } from './Board/call';
import type { Skin } from './skins';
import { accent, accentInk, T } from './theme';

/** Final result over the court. "See result" sits below, in the bottom bar. */
export function WinOverlay({ m, skin }: { m: MatchView; skin: Skin }) {
  const winner = m.winner!;
  const side = sideOf(m, winner);

  return (
    <div
      className="dink-modal"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 8,
        background: 'rgba(12,14,16,.8)',
        backdropFilter: 'blur(3px)',
        WebkitBackdropFilter: 'blur(3px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 20,
        color: skin.overlayInk,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: '.18em',
          textTransform: 'uppercase',
        }}
      >
        Game
      </div>
      <div
        style={{
          fontSize: 'min(64px, 20cqh)',
          fontWeight: skin.score.weight,
          fontFamily: skin.score.font,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1,
        }}
      >
        {m.score[winner]}–{m.score[(1 - winner) as TeamIdx]}
      </div>
      <h2
        style={{
          margin: 0,
          maxWidth: '100%',
          overflowWrap: 'anywhere',
          fontSize: 28,
          fontWeight: 900,
          color: '#fff',
          lineHeight: 1.1,
          fontFamily: '"Bricolage Grotesque", system-ui',
          animation: 'dinkPop .5s cubic-bezier(.3,1.3,.5,1) both',
        }}
      >
        {subjectName(side)}
        <span style={{ display: 'block', fontSize: 18, fontWeight: 700 }}>
          {verbFor(side, 'win')} it
        </span>
      </h2>
    </div>
  );
}

/** The scrim a dialog sits on. `onDismiss` runs on a tap outside the panel. */
export function DialogShell({
  skin,
  onDismiss,
  children,
}: {
  skin: Skin;
  onDismiss?: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="dink-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss?.();
      }}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 30,
        background: 'rgba(8,10,12,.62)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        fontFamily: skin.fontFamily,
      }}
    >
      {children}
    </div>
  );
}

interface DialogButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  primary?: boolean;
}
export function DialogButton({ primary, children, ...rest }: DialogButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className="dink-btn"
      style={{
        flex: 1,
        minHeight: 48,
        padding: '10px 8px',
        border: primary ? 0 : `1px solid ${T.edge}`,
        cursor: 'pointer',
        borderRadius: 999,
        background: primary ? accent : T.soft,
        color: primary ? accentInk : T.ink,
        fontFamily: T.display,
        fontWeight: 800,
        fontSize: 15,
      }}
    >
      {children}
    </button>
  );
}

interface ConfirmDialogProps {
  skin: Skin;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}
export function ConfirmDialog({
  skin,
  title,
  body,
  confirmLabel,
  cancelLabel = 'Keep playing',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { titleId, dialogProps } = useModal(onCancel);

  return (
    <DialogShell skin={skin} onDismiss={onCancel}>
      <div {...dialogProps} className="dink-dialog">
        <h2 id={titleId} className="dink-dialog-title">
          {title}
        </h2>
        <p
          style={{
            fontFamily: T.body,
            fontSize: 15,
            fontWeight: 500,
            color: T.muted,
            margin: '8px 0 0',
            lineHeight: 1.4,
          }}
        >
          {body}
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <DialogButton onClick={onCancel}>{cancelLabel}</DialogButton>
          <DialogButton onClick={onConfirm} primary>
            {confirmLabel}
          </DialogButton>
        </div>
      </div>
    </DialogShell>
  );
}
