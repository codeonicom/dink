/* Players.tsx — the players on the court (avatar and name) and the paddle badge
 * on whoever serves. Names are plain text here; they are edited in NameEditor. */

import type { CSSProperties, ReactNode } from 'react';

import type { MatchView } from '../../../Stores/useMatchStore';
import type { Pair, TeamIdx } from '../../../Types/Game';
import type { Slot } from '../../../Utils/courtView';
import { singlesPOnRight, teamRow } from '../../../Utils/courtView';
import { initialOf } from '../../../Utils/graphemes';
import { Paddle } from '../Atoms';
import type { Skin } from '../skins';

export type FlipFn = (id: string) => (el: HTMLElement | null) => void;

/** Two equal halves that a long name cannot push apart. */
const HALVES = 'minmax(0, 1fr) minmax(0, 1fr)';

interface BoardAvatarProps {
  m: MatchView;
  sk: Skin;
  single: boolean;
  flip: FlipFn;
  team: TeamIdx;
  slot?: Slot;
  alignBadge?: 'left' | 'right';
  role?: 'court' | 'token';
  flipId?: string;
  isServ?: boolean;
}
export function BoardAvatar({
  m,
  sk,
  single,
  flip,
  team,
  slot,
  alignBadge = 'right',
  role = 'court',
  flipId,
  isServ,
}: BoardAvatarProps) {
  const A = sk.avatar;
  const token = role === 'token';
  const name = single ? (m.names as Pair)[team] : slot!.name;
  const hot = A.highlightServ && isServ;
  const size = single ? A.size : A.sizeD;

  return (
    <div
      ref={!token && flipId ? flip(flipId) : undefined}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        width: '100%',
        minWidth: 0,
      }}
    >
      <div style={{ position: 'relative' }}>
        <div
          aria-hidden="true"
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: hot ? A.faceBgServ : A.faceBg,
            color: hot ? A.faceColorServ : A.faceColor,
            fontWeight: A.faceWeight,
            fontSize: A.faceSize,
            fontFamily: A.faceFont,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: hot ? A.faceBorderServ : A.faceBorder,
            boxShadow: hot ? A.faceShadowServ : A.faceShadow,
            visibility: token ? 'hidden' : 'visible',
          }}
        >
          {initialOf(name)}
        </div>
        {token && (
          <ServerBadge
            avatar={A}
            alignBadge={alignBadge}
            number={single ? undefined : m.serverD.number}
          />
        )}
      </div>
      <span
        style={{
          maxWidth: 'calc(100% - 12px)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: 13,
          lineHeight: 1.4,
          fontWeight: A.nameWeight,
          color: A.nameColor,
          fontFamily: A.nameFont,
          background: A.nameBg,
          borderRadius: 7,
          padding: '2px 8px',
          textTransform: A.nameUpper ? 'uppercase' : 'none',
          letterSpacing: A.nameUpper ? '.05em' : '0',
          visibility: token ? 'hidden' : 'visible',
        }}
      >
        {name}
      </span>
    </div>
  );
}

/** The small paddle badge pinned to the avatar that holds the server token. */
function ServerBadge({
  avatar,
  alignBadge,
  number,
}: {
  avatar: Skin['avatar'];
  alignBadge: 'left' | 'right';
  number: number | undefined;
}) {
  return (
    <div
      style={
        {
          position: 'absolute',
          [alignBadge]: -7,
          bottom: -5,
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: avatar.tokenBg,
          border: avatar.tokenBorder,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        } as CSSProperties
      }
    >
      <Paddle size={11} color={avatar.paddle} number={number} inkColor={avatar.paddleInk} />
    </div>
  );
}

interface BoardRowProps {
  m: MatchView;
  sk: Skin;
  single: boolean;
  flip: FlipFn;
  team: TeamIdx;
}
export function BoardRow({ m, sk, single, flip, team }: BoardRowProps) {
  const shared = { m, sk, single, flip, team };
  let left: ReactNode = null;
  let right: ReactNode = null;
  if (single) {
    const avatar = <BoardAvatar {...shared} flipId={`p${team}`} isServ={m.server === team} />;
    if (singlesPOnRight(m, team)) right = avatar;
    else left = avatar;
  } else {
    const [a, b] = teamRow(m, team).map((slot, i) => (
      <BoardAvatar
        {...shared}
        key={slot.idx}
        slot={slot}
        isServ={slot.isServer}
        alignBadge={i === 0 ? 'left' : 'right'}
        flipId={`p${team}-${slot.idx}`}
      />
    ));
    left = a;
    right = b;
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: sk.padding,
        display: 'flex',
        flexDirection: team === 1 ? 'column' : 'column-reverse',
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: HALVES }}>
        <div style={{ display: 'flex', justifyContent: 'center', minWidth: 0 }}>{left}</div>
        <div style={{ display: 'flex', justifyContent: 'center', minWidth: 0 }}>{right}</div>
      </div>
    </div>
  );
}
