/* NetCall.tsx — the net with the score call on it (and "Game point"), plus the
 * panel that says who is serving. */

import type { MatchView } from '../../../Stores/useMatchStore';
import {
  calloutLong,
  calloutString,
  singlesCallout,
  singlesCalloutLong,
} from '../../../Utils/courtView';
import type { useCallout } from '../anim';
import type { Skin } from '../skins';
import { TOUCH_TARGET } from './BoardHeader';
import { isGamePoint } from './call';

interface NetCallProps {
  m: MatchView;
  sk: Skin;
  callout: ReturnType<typeof useCallout>;
}
// Past the usual function length mostly on skin-token styles for one figure.
export function NetCall({ m, sk, callout }: NetCallProps) {
  const single = m.mode === 'singles';
  const short = single ? singlesCallout(m) : calloutString(m);
  const full = single ? singlesCalloutLong(m) : calloutLong(m);
  const gamePoint = isGamePoint(m);

  return (
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: 0,
        right: 0,
        transform: 'translateY(-50%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 6,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: sk.net.inset,
          right: sk.net.inset,
          height: sk.net.height,
          background: sk.net.bg,
          borderRadius: 2,
          opacity: sk.net.opacity,
        }}
      />
      <button
        {...callout.bind}
        aria-label={`Score call ${full}${gamePoint ? '. Game point' : ''}`}
        aria-expanded={callout.open}
        style={{
          position: 'relative',
          zIndex: 2,
          minWidth: TOUCH_TARGET,
          minHeight: TOUCH_TARGET,
          background: sk.pill.bg,
          color: sk.pill.color,
          border: sk.pill.border,
          borderRadius: sk.pill.radius,
          padding: sk.pill.padding,
          fontSize: sk.pill.size,
          fontWeight: sk.pill.weight,
          fontFamily: sk.pill.font,
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: sk.pill.letter,
          lineHeight: 1.1,
          whiteSpace: 'nowrap',
          pointerEvents: 'auto',
          cursor: 'pointer',
          boxShadow: sk.pill.shadow,
        }}
      >
        {gamePoint && (
          <span
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
            }}
          >
            Game point
          </span>
        )}
        {short}
      </button>
      {callout.open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'max-content',
            maxWidth: '88%',
            textAlign: 'center',
            overflowWrap: 'anywhere',
            background: sk.tooltip.bg,
            color: sk.tooltip.fg,
            fontSize: 13,
            fontWeight: sk.tooltip.weight,
            padding: '8px 12px',
            borderRadius: 10,
            boxShadow: '0 6px 18px rgba(0,0,0,.25)',
            zIndex: 10,
          }}
        >
          {full}
        </div>
      )}
    </div>
  );
}
