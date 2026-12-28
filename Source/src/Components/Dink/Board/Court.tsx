/* Court.tsx — the court: two halves that are buttons, with lines, scores,
 * players, server paddle, effects, the net and the win overlay drawn over them. */

import type { ComponentProps, CSSProperties } from 'react';

import type { MatchView } from '../../../Stores/useMatchStore';
import type { TeamIdx } from '../../../Types/Game';
import { doublesServeCell, singlesServeCell } from '../../../Utils/courtView';
import { subjectName } from '../../../Utils/wording';
import { AnnounceLayer, CourtFxLayer, ServerTokenLayer, type useCallout } from '../anim';
import { WinOverlay } from '../Overlays';
import type { Skin } from '../skins';
import { sideOf } from './call';
import { CourtLines } from './CourtLines';
import { NetCall } from './NetCall';
import { BoardAvatar, BoardRow, type FlipFn } from './Players';
import { ScoreDigits } from './ScoreDigits';

interface CourtProps {
  m: MatchView;
  sk: Skin;
  flip: FlipFn;
  /** Duration multiplier from the animation-speed setting. */
  speed: number;
  fxItems: ComponentProps<typeof CourtFxLayer>['items'];
  announceItem: ComponentProps<typeof AnnounceLayer>['item'];
  callout: ReturnType<typeof useCallout>;
  onRally: (e: React.MouseEvent<HTMLButtonElement>, team: TeamIdx) => void;
}
export function Court({ m, sk, flip, speed, fxItems, announceItem, callout, onRally }: CourtProps) {
  const single = m.mode === 'singles';
  const paper = sk.id === 'paper';

  return (
    <div className="dink-board-court">
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          containerType: 'size',
          background: sk.court.bg,
          borderRadius: sk.court.radius,
          overflow: 'hidden',
          border: sk.court.border,
          boxShadow: sk.court.shadow,
          backdropFilter: sk.court.backdropFilter,
          WebkitBackdropFilter: sk.court.backdropFilter,
        }}
      >
        <CourtLines lines={sk.lines} />
        <ScoreDigits m={m} sk={sk} speed={speed} />
        <BoardRow m={m} sk={sk} single={single} flip={flip} team={1} />
        <BoardRow m={m} sk={sk} single={single} flip={flip} team={0} />
        <ServePaddle m={m} sk={sk} flip={flip} />
        <CourtFxLayer items={fxItems} speed={speed} />
        <AnnounceLayer
          item={announceItem}
          speed={speed}
          hidden={callout.open}
          colors={{
            bg: paper ? '#2A2520' : '#14181A',
            fg: paper ? '#FBF6EA' : '#fff',
            accent: paper ? '#FBF6EA' : sk.accent,
          }}
        />
        <HalfButton m={m} team={1} onRally={onRally} />
        <NetCall m={m} sk={sk} callout={callout} />
        <HalfButton m={m} team={0} onRally={onRally} />
        {m.isOver && <WinOverlay m={m} skin={sk} />}
      </div>
    </div>
  );
}

/** The travelling paddle, on the avatar of whoever serves. */
function ServePaddle({ m, sk, flip }: { m: MatchView; sk: Skin; flip: FlipFn }) {
  const single = m.mode === 'singles';
  const sc = single ? singlesServeCell(m) : doublesServeCell(m);

  return (
    <ServerTokenLayer
      team={sc.team}
      cellRight={sc.cellRight}
      flipRef={flip('paddle')}
      padding={sk.padding}
    >
      <BoardAvatar
        m={m}
        sk={sk}
        single={single}
        flip={flip}
        team={sc.team}
        slot={sc.slot}
        alignBadge={sc.align}
        role="token"
      />
    </ServerTokenLayer>
  );
}

function HalfButton({
  m,
  team,
  onRally,
}: {
  m: MatchView;
  team: TeamIdx;
  onRally: CourtProps['onRally'];
}) {
  return (
    <button
      className="dink-half"
      aria-label={`Rally won by ${subjectName(sideOf(m, team))}`}
      disabled={m.isOver}
      onClick={(e) => onRally(e, team)}
      style={{ [team === 1 ? 'top' : 'bottom']: 0 } as CSSProperties}
    />
  );
}
