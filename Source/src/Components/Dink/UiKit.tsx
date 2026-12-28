/* UiKit.tsx — shared Dink UI: buttons, controls and the screen scaffold.
 * Court-View language, themeable per Court Style. There is no fake phone frame
 * or status bar; the app is responsive (mobile full-bleed, desktop = brand rail
 * + app surface). Icons are in `Icons.tsx`, the app frame in `Frame.tsx`. */

import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

import { radioProps } from './radioKeys';
import { accent, accentInk, CARD_STYLE, chrome, HIT_SIZE, T } from './theme';

export { SiteLinks } from './Frame';
export { Icon } from './Icons';

/* ─── Buttons ─────────────────────────────────────────────────────────── */
type BtnKind = 'primary' | 'secondary' | 'ghost';
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: BtnKind;
}

export function Btn({ kind = 'primary', children, style, ...rest }: BtnProps) {
  const base: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontFamily: T.display,
    fontWeight: 800,
    fontSize: 16,
    borderRadius: 16,
    padding: '15px 22px',
    cursor: 'pointer',
    border: 0,
    width: '100%',
    transition: 'transform .12s ease, filter .15s ease',
    userSelect: 'none',
  };
  const kinds: Record<BtnKind, CSSProperties> = {
    primary: { background: accent, color: accentInk, boxShadow: '0 6px 0 rgba(20,24,26,.14)' },
    secondary: { background: T.ink, color: '#fff', boxShadow: '0 6px 0 rgba(20,24,26,.16)' },
    ghost: {
      background: 'transparent',
      color: T.ink,
      boxShadow: 'none',
      border: `1.5px solid ${T.edge}`,
    },
  };

  return (
    <button {...rest} className="dink-btn" style={{ ...base, ...kinds[kind], ...style }}>
      {children}
    </button>
  );
}

/* ─── Segmented control ───────────────────────────────────────────────── */
interface SegOption<V> {
  value: V;
  label: string;
}
interface SegmentedProps<V extends string | number> {
  value: V;
  onChange: (v: V) => void;
  options: SegOption<V>[];
  /** Accessible name of the group: its text, or the id of the visible heading. */
  label?: string;
  labelledBy?: string;
  style?: CSSProperties;
}

/** A radio group drawn as one row of options. */
export function Segmented<V extends string | number>({
  value,
  onChange,
  options,
  label,
  labelledBy,
  style,
}: SegmentedProps<V>) {
  const values = options.map((o) => o.value);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-labelledby={labelledBy}
      style={{
        display: 'grid',
        gridAutoFlow: 'column',
        gridAutoColumns: 'minmax(0, 1fr)',
        gap: 4,
        padding: 4,
        background: T.soft,
        borderRadius: 14,
        border: `1px solid ${T.edge}`,
        ...style,
      }}
    >
      {options.map((o) => {
        const on = o.value === value;

        return (
          <button
            key={String(o.value)}
            type="button"
            {...radioProps(values, value, o.value, onChange)}
            style={{
              border: 0,
              cursor: 'pointer',
              borderRadius: 11,
              padding: '10px 6px',
              minHeight: HIT_SIZE,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontFamily: T.display,
              fontWeight: 800,
              fontSize: 14,
              background: on ? accent : 'transparent',
              color: on ? accentInk : T.muted,
              boxShadow: on ? '0 2px 6px rgba(20,24,26,.14)' : 'none',
              transition: 'background .18s ease, color .18s ease',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

interface ToggleProps {
  on: boolean;
  onChange: (on: boolean) => void;
  /** Id of the visible text that names the switch. */
  labelledBy: string;
}
export function Toggle({ on, onChange, labelledBy }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!on)}
      style={{
        width: 50,
        height: HIT_SIZE,
        border: 0,
        padding: 0,
        cursor: 'pointer',
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
      }}
    >
      <span
        data-track
        style={{
          position: 'relative',
          width: 50,
          height: 30,
          borderRadius: 999,
          background: on ? accent : T.edge,
          transition: 'background .2s ease',
        }}
      >
        <span
          data-knob
          style={{
            position: 'absolute',
            top: 3,
            left: on ? 23 : 3,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: on ? accentInk : T.surface,
            transition: 'left .2s ease',
            boxShadow: '0 1px 3px rgba(0,0,0,.3)',
          }}
        />
      </span>
    </button>
  );
}

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
}
export function Card({ children, style }: CardProps) {
  return <div style={{ ...CARD_STYLE, ...style }}>{children}</div>;
}

interface LabelProps {
  children: ReactNode;
  id?: string;
  style?: CSSProperties;
}
/** A section heading. */
export function Label({ children, id, style }: LabelProps) {
  return (
    <h2
      id={id}
      style={{
        fontFamily: T.display,
        fontWeight: 800,
        fontSize: 12.5,
        letterSpacing: '.1em',
        textTransform: 'uppercase',
        color: T.muted,
        margin: '0 0 9px',
        ...style,
      }}
    >
      {children}
    </h2>
  );
}

interface TopBarProps {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
}
export function TopBar({ title, onBack, right }: TopBarProps) {
  const side: CSSProperties = { minWidth: HIT_SIZE, display: 'flex' };

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        margin: '0 0 13px',
        minHeight: HIT_SIZE,
      }}
    >
      <span style={side}>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            style={{ ...chrome(T.ink), marginLeft: -12, fontSize: 26 }}
          >
            ‹
          </button>
        )}
      </span>
      <h1 style={{ fontFamily: T.display, fontWeight: 800, fontSize: 16, color: T.ink }}>
        {title}
      </h1>
      <span style={{ ...side, justifyContent: 'flex-end' }}>{right}</span>
    </header>
  );
}

/* ─── Screen scaffold ─────────────────────────────────────────────────── */
interface ScreenProps {
  children: ReactNode;
  bg?: string;
  pad?: boolean;
  /** Pinned below the scrolling content. */
  footer?: ReactNode;
}
export function Screen({ children, bg = T.bg, pad = true, footer }: ScreenProps) {
  const bottom = footer ? 16 : 30;

  return (
    <div
      className="dink-screen"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        background: bg,
        animation: 'screenIn .34s cubic-bezier(.25,1,.4,1) both',
      }}
    >
      <main
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          padding: pad ? `max(18px, env(safe-area-inset-top)) 22px ${bottom}px` : 0,
        }}
      >
        {children}
      </main>
      {footer && (
        <div style={{ padding: '10px 22px max(18px, env(safe-area-inset-bottom))' }}>{footer}</div>
      )}
    </div>
  );
}
