/* ServeDiagram.tsx — small court diagram for the rules: the serve goes
 * cross-court; an even score serves from the right box. */

import { T } from './theme';

// Long because it is the static markup of one SVG figure and its caption.
export function ServeDiagram() {
  const ink = 'var(--app-ink, #14181A)';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <svg
        width="108"
        height="150"
        viewBox="0 0 108 150"
        style={{ flexShrink: 0, color: ink }}
        aria-hidden="true"
      >
        <rect
          x="4"
          y="4"
          width="100"
          height="142"
          rx="6"
          fill="color-mix(in oklab, var(--accent) 9%, transparent)"
          stroke="currentColor"
          strokeOpacity="0.32"
          strokeWidth="1.4"
        />
        <line
          x1="4"
          y1="75"
          x2="104"
          y2="75"
          stroke="currentColor"
          strokeOpacity="0.5"
          strokeWidth="2"
        />
        <rect
          x="4"
          y="56"
          width="100"
          height="19"
          fill="color-mix(in oklab, var(--accent) 14%, transparent)"
        />
        <rect
          x="4"
          y="75"
          width="100"
          height="19"
          fill="color-mix(in oklab, var(--accent) 14%, transparent)"
        />
        <line
          x1="4"
          y1="56"
          x2="104"
          y2="56"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <line
          x1="4"
          y1="94"
          x2="104"
          y2="94"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <line
          x1="54"
          y1="4"
          x2="54"
          y2="56"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <line
          x1="54"
          y1="94"
          x2="54"
          y2="146"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <rect
          x="54"
          y="94"
          width="50"
          height="52"
          fill="color-mix(in oklab, var(--accent) 22%, transparent)"
        />
        <rect
          x="4"
          y="4"
          width="50"
          height="52"
          fill="color-mix(in oklab, var(--accent) 12%, transparent)"
        />
        <line
          x1="79"
          y1="120"
          x2="29"
          y2="30"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <circle cx="79" cy="120" r="5" fill="var(--accent)" />
        <circle cx="29" cy="30" r="3.5" fill="none" stroke="var(--accent)" strokeWidth="2" />
      </svg>
      <div>
        <div
          style={{
            fontFamily: T.display,
            fontWeight: 800,
            fontSize: 15,
            color: T.ink,
            marginBottom: 5,
          }}
        >
          Always serve cross-court (diagonally)
        </div>
        <div
          style={{
            fontFamily: T.body,
            fontSize: 13,
            color: T.muted,
            lineHeight: 1.45,
            fontWeight: 500,
          }}
        >
          The serve always travels <b style={{ color: T.ink }}>diagonally</b>, clearing the kitchen
          into the box across from you. In <b style={{ color: T.ink }}>singles</b>, serve from the
          right on even scores and the left on odd. In <b style={{ color: T.ink }}>doubles</b>,
          server 1 is whoever is standing in the <b style={{ color: T.ink }}>right service court</b>{' '}
          when the team wins back the serve.
        </div>
      </div>
    </div>
  );
}
