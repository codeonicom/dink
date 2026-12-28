/* Scoreboard.tsx — the court-shaped score page (singles + doubles).
 *
 * `Scoreboard` receives a live match view `m` + a `skin`, owns the hooks and
 * dialog state, and lays out the pieces in Board/. Every visual value is read
 * from `skin`, so one set of components renders all five court styles. When the
 * match is won the court locks and "See result" appears in the bottom bar. */

import { useState } from 'react';

import { useBackGuard } from '../../Hooks/useScreenHistory';
import type { MatchView } from '../../Stores/useMatchStore';
import type { TeamIdx } from '../../Types/Game';
import { useAnnounce, useCallout, useCourtFx, useFlipper, useRallyTap } from './anim';
import { type BoardDialog, BoardDialogs } from './Board/BoardDialogs';
import { BoardFooter } from './Board/BoardFooter';
import { BoardFrame } from './Board/BoardFrame';
import { BoardHeader } from './Board/BoardHeader';
import { Court } from './Board/Court';
import { useBoardNews } from './Board/useBoardNews';
import type { Skin } from './skins';
import { FLIP_MS } from './theme';

interface ScoreboardProps {
  m: MatchView;
  skin: Skin;
  onExit: () => void;
  onNewMatch: () => void;
  onFinish: () => void;
  /** Open Settings and come back to this match. */
  onSettings?: () => void;
  flipMs?: number;
}

export function Scoreboard({
  m,
  skin: sk,
  onExit,
  onNewMatch,
  onFinish,
  onSettings,
  flipMs = FLIP_MS,
}: ScoreboardProps) {
  const speed = flipMs / FLIP_MS;
  const flip = useFlipper({
    duration: Math.round(flipMs * 1.45),
    easing: 'cubic-bezier(.42,0,.16,1)',
  });
  const fx = useCourtFx(speed);
  const banner = useAnnounce(speed);
  const callout = useCallout();
  const tap = useRallyTap(m, fx, sk.fx);
  const live = useBoardNews(m, banner);

  const [dialog, setDialog] = useState<BoardDialog | null>(null);
  const close = () => setDialog(null);
  // Only guard a live match with progress: nothing to lose before the first rally or once over.
  const dirty = m.hasProgress;
  // The device's back button closes what is open, then asks before leaving.
  useBackGuard(() => {
    if (dialog) close();
    else if (dirty) setDialog('leave');
    else return false;

    return true;
  });

  const onRally = (e: React.MouseEvent<HTMLButtonElement>, team: TeamIdx) => {
    if (!m.isOver) tap(e, team);
  };

  return (
    <BoardFrame sk={sk}>
      <h1 className="dink-sr-only">{m.mode === 'singles' ? 'Singles' : 'Doubles'} match</h1>
      <BoardHeader
        sk={sk}
        onHome={() => (dirty ? setDialog('leave') : onExit())}
        onHelp={() => setDialog('rules')}
        onNames={() => setDialog('names')}
        onSettings={onSettings}
        onNew={() => (dirty ? setDialog('new') : onNewMatch())}
      />
      <Court
        m={m}
        sk={sk}
        flip={flip}
        speed={speed}
        fxItems={fx.items}
        announceItem={banner.item}
        callout={callout}
        onRally={onRally}
      />
      <BoardFooter m={m} sk={sk} onFinish={onFinish} />
      <p className="dink-sr-only" aria-live="polite" aria-atomic="true">
        <span key={live.id}>{live.text}</span>
      </p>
      <BoardDialogs
        m={m}
        sk={sk}
        open={dialog}
        onClose={close}
        onExit={onExit}
        onNewMatch={onNewMatch}
      />
    </BoardFrame>
  );
}
