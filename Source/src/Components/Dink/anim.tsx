/* anim.tsx — shared animation layer for the score page.
 *
 *  • useFlipper()      FLIP engine. flip(id) → a STABLE ref callback; any element
 *                      tagged with a flip id animates from its previous layout
 *                      position whenever it moves (player swaps court, paddle
 *                      travels to a new server, …).
 *  • useCourtFx()      transient tap feedback — ripples + floating "+1" pips.
 *  • CourtFxLayer      renders the ripples / pips.
 *  • useCallout()      hover/tap state for the centre callout pill.
 *  • useAnnounce()     transient serve-change banner.
 *  • ServerTokenLayer  places the single travelling server paddle in the correct
 *                      court quadrant; FLIP glides it on change.
 *  • useRallyTap()     court tap → ripple + (point ⇒ +1 | side-out ⇒ travel). */

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { MatchView } from '../../Stores/useMatchStore';
import type { TeamIdx } from '../../Types/Game';
import type { SkinFxColors } from './skins';
import { FLIP_MS } from './theme';

const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type FlipNode = HTMLElement & { __flipAnim?: Animation };
export type FlipRef = (el: HTMLElement | null) => void;

/* ── FLIP ──────────────────────────────────────────────────────────────── */
export function useFlipper({ duration = FLIP_MS, easing = 'cubic-bezier(.4,0,.18,1)' } = {}) {
  const nodes = useRef(new Map<string, FlipNode>());
  const prev = useRef(new Map<string, { x: number; y: number }>());
  const cbs = useRef(new Map<string, FlipRef>());

  const flip = (id: string): FlipRef => {
    if (!cbs.current.has(id)) {
      cbs.current.set(id, (el: HTMLElement | null) => {
        if (el) nodes.current.set(id, el as FlipNode);
        else nodes.current.delete(id);
      });
    }

    return cbs.current.get(id)!;
  };

  useLayoutEffect(() => {
    nodes.current.forEach((el, id) => {
      const x = el.offsetLeft;
      const y = el.offsetTop;
      const p = prev.current.get(id);
      if (p && !PREFERS_REDUCED_MOTION) {
        const dx = p.x - x;
        const dy = p.y - y;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.__flipAnim?.cancel();
          el.__flipAnim = el.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
            { duration, easing }
          );
        }
      }
      prev.current.set(id, { x, y });
    });
  });

  return flip;
}

/* ── Tap feedback (ripple + "+1") ──────────────────────────────────────── */
/* Durations at the default speed, in ms; the animation-speed setting scales them. */
const RIPPLE_MS = 700;
const PIP_MS = 1200;
const BANNER_MS = 2200;
/** An effect is removed this long after its animation ends. */
const FX_LINGER_MS = 150;
/** A second tap on the same half within this time is a double tap, not a rally. */
export const TAP_REPEAT_MS = 400;

let fxSeq = 0;
interface FxItem {
  id: number;
  type: 'ripple' | 'point';
  x?: number;
  y?: number;
  color: string;
  team?: TeamIdx;
  ttl: number;
}

export function useCourtFx(speed = 1) {
  const [items, setItems] = useState<FxItem[]>([]);
  const add = (it: Omit<FxItem, 'id'>) => {
    const id = ++fxSeq;
    setItems((s) => [...s, { ...it, id }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), it.ttl);
  };

  return {
    items,
    ripple: (x: number, y: number, color: string) =>
      add({ type: 'ripple', x, y, color, ttl: RIPPLE_MS * speed + FX_LINGER_MS }),
    point: (team: TeamIdx, color: string) =>
      add({ type: 'point', team, color, ttl: PIP_MS * speed + FX_LINGER_MS }),
  };
}

export function CourtFxLayer({ items, speed = 1 }: { items: FxItem[]; speed?: number }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 6,
      }}
    >
      {items.map((it) =>
        it.type === 'ripple' ? (
          <span
            key={it.id}
            className="dink-ripple"
            style={{
              position: 'absolute',
              left: it.x,
              top: it.y,
              width: 132,
              height: 132,
              marginLeft: -66,
              marginTop: -66,
              borderRadius: '50%',
              border: `2px solid ${it.color}`,
              animation: `fxRipple ${Math.round(RIPPLE_MS * speed)}ms ease-out forwards`,
            }}
          />
        ) : (
          <span
            key={it.id}
            style={
              {
                position: 'absolute',
                // Beside the digit, so "+1" is never read as part of the score.
                left: '85%',
                [it.team === 1 ? 'top' : 'bottom']: '20%',
                transform: 'translateX(-50%)',
                fontFamily: '"Bricolage Grotesque", system-ui',
                fontSize: 'min(48px, 12cqw)',
                fontWeight: 800,
                lineHeight: 1,
                color: it.color,
                textShadow: '0 3px 14px rgba(0,0,0,.3)',
                animation: `fxPipUp ${Math.round(PIP_MS * speed)}ms cubic-bezier(.32,.72,.26,1) forwards`,
              } as CSSProperties
            }
          >
            +1
          </span>
        )
      )}
    </div>
  );
}

/* ── Centre-callout hover/tap state ────────────────────────────────────── */
export function useCallout() {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    open,
    bind: {
      onMouseEnter: () => {
        clearTimeout(timer.current);
        setOpen(true);
      },
      onMouseLeave: () => {
        clearTimeout(timer.current);
        setOpen(false);
      },
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        clearTimeout(timer.current);
        setOpen(true);
        timer.current = setTimeout(() => setOpen(false), 1800);
      },
    },
  };
}

/* ── Announcement banner ("Side out · Riley serves") ───────────────────── */
interface AnnounceItem {
  title: string;
  body: string;
  team: TeamIdx;
  key: number;
}
export function useAnnounce(speed = 1) {
  const [item, setItem] = useState<AnnounceItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (data: { title: string; body: string; team: TeamIdx }, ttl = BANNER_MS * speed) => {
    clearTimeout(timer.current);
    setItem({ ...data, key: ++fxSeq });
    timer.current = setTimeout(() => setItem(null), ttl);
  };

  return { item, show };
}

interface AnnounceColors {
  bg: string;
  fg: string;
  accent: string;
}
export function AnnounceLayer({
  item,
  colors,
  speed = 1,
  hidden = false,
}: {
  item: AnnounceItem | null;
  colors: AnnounceColors;
  speed?: number;
  /** Out of the way while the serving panel is open. */
  hidden?: boolean;
}) {
  if (!item) return null;
  // Sit in the gap between the centre callout and that side's big score,
  // leaning toward the net, on the serving team's half (team 1 = top).
  const top = item.team === 1 ? '38%' : '62%';

  return (
    <div
      aria-hidden="true"
      className="dink-banner"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: `var(--banner-top, ${top})`,
        transform: 'translateY(-50%)',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 7,
        visibility: hidden ? 'hidden' : 'visible',
      }}
    >
      <div
        key={item.key}
        style={{
          animation: `fxAnnounce ${Math.round(BANNER_MS * speed)}ms cubic-bezier(.3,.9,.3,1) forwards`,
          background: colors.bg,
          borderRadius: 999,
          padding: '7px 18px 8px',
          border: '2px solid rgba(255,255,255,.16)',
          textAlign: 'center',
          maxWidth: '88%',
          boxShadow: '0 10px 26px rgba(0,0,0,.34)',
        }}
      >
        <div
          style={{
            fontFamily: '"Bricolage Grotesque", system-ui',
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: '.16em',
            textTransform: 'uppercase',
            color: colors.accent,
          }}
        >
          {item.title}
        </div>
        <div
          style={{
            fontFamily: '"Bricolage Grotesque", system-ui',
            fontSize: 'var(--banner-size, 18px)',
            fontWeight: 800,
            color: colors.fg,
            lineHeight: 1.12,
            marginTop: 1,
            overflowWrap: 'anywhere',
          }}
        >
          {item.body}
        </div>
      </div>
    </div>
  );
}

/* ── Travelling server paddle ──────────────────────────────────────────── */
interface ServerTokenLayerProps {
  team: TeamIdx;
  cellRight: boolean;
  flipRef: FlipRef;
  padding?: string;
  children: ReactNode;
}
export function ServerTokenLayer({
  team,
  cellRight,
  flipRef,
  padding = '16px 0',
  children,
}: ServerTokenLayerProps) {
  const cell = (t: TeamIdx, right: boolean) => (
    <div style={{ display: 'flex', justifyContent: 'center', minWidth: 0 }}>
      {team === t && cellRight === right ? (
        <div ref={flipRef} style={{ width: '100%', minWidth: 0 }}>
          {children}
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding,
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'none',
        zIndex: 5,
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          alignItems: 'start',
        }}
      >
        {cell(1, false)}
        {cell(1, true)}
      </div>
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          alignItems: 'end',
        }}
      >
        {cell(0, false)}
        {cell(0, true)}
      </div>
    </div>
  );
}

/* ── Court tap handlers ────────────────────────────────────────────────── */
type Fx = ReturnType<typeof useCourtFx>;

/** A tap (or Enter / Space) on a half: ripple, "+1" if the server won, then score.
 * A repeat on the same half within `TAP_REPEAT_MS` is ignored. */
export function useRallyTap(m: MatchView, fx: Fx, colors: SkinFxColors) {
  const last = useRef<{ team: TeamIdx; at: number } | null>(null);

  return (e: React.MouseEvent<HTMLButtonElement>, team: TeamIdx) => {
    const at = Date.now();
    if (last.current?.team === team && at - last.current.at < TAP_REPEAT_MS) return;
    last.current = { team, at };

    const half = e.currentTarget.getBoundingClientRect();
    const court = e.currentTarget.parentElement!.getBoundingClientRect();
    // A keyboard press has no position: ripple from the middle of the half.
    const x = e.detail ? e.clientX - court.left : half.width / 2;
    const y = e.detail ? e.clientY - court.top : half.top - court.top + half.height / 2;
    const serverTeam = m.mode === 'singles' ? m.server : m.serverD.team;
    fx.ripple(x, y, colors.ripple);
    if (team === serverTeam) fx.point(team, colors.point);
    m.award(team);
  };
}
