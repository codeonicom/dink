/* Frame.tsx — the responsive app frame with its desktop brand rail, and the
 * site links it shares with Home, Settings and the 404 page. */

import type { CSSProperties, ReactNode } from 'react';

import { Paddle } from './Atoms';
import {
  accent,
  accentInk,
  CODEONI_PLAYGROUND_URL,
  CODEONI_PROJECT_URL,
  CODEONI_URL,
  T,
} from './theme';

interface SiteLinksProps {
  style?: CSSProperties;
  className?: string;
}
/** The way back to the main site: CodeOni's home, its playground and Dink's project page. */
export function SiteLinks({ style, className }: SiteLinksProps) {
  return (
    <nav
      aria-label="CodeOni"
      className={className ? `dink-links ${className}` : 'dink-links'}
      style={{
        fontFamily: T.body,
        fontSize: 12.5,
        color: T.muted,
        ...style,
      }}
    >
      <a href={CODEONI_URL} style={{ color: 'inherit' }}>
        by CodeOni
      </a>
      <a href={CODEONI_PLAYGROUND_URL} style={{ color: 'inherit' }}>
        Playground
      </a>
      <a href={CODEONI_PROJECT_URL} style={{ color: 'inherit' }}>
        About Dink
      </a>
    </nav>
  );
}

interface AppFrameProps {
  children: ReactNode;
  screenBg?: string;
}
/**
 * Responsive shell. Mobile: the app fills the viewport. Tablet: a
 * centered elevated card. Desktop: a themed brand rail beside the app surface,
 * on an accent-glow backdrop. The layout/breakpoints live in `dink.css`; the
 * stage background is the live screen colour (passed in). The rail is only
 * shown on desktop (hidden via CSS otherwise). Long because the rail is mostly
 * inline styles.
 */
export function AppFrame({ children, screenBg = T.bg }: AppFrameProps) {
  return (
    <div className="dink-frame">
      <div className="dink-shell">
        <aside className="dink-rail">
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                background: accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Paddle size={18} color={accentInk} />
            </div>
            <span
              style={{
                fontFamily: T.display,
                fontWeight: 900,
                fontSize: 26,
                letterSpacing: '-0.02em',
                color: T.ink,
              }}
            >
              Dink
            </span>
          </div>

          <div>
            <div
              style={{
                fontFamily: T.display,
                fontWeight: 900,
                fontSize: 40,
                lineHeight: 1.04,
                letterSpacing: '-0.025em',
                color: T.ink,
                textWrap: 'balance',
              }}
            >
              Keep score,
              <br />
              not the arguments.
            </div>
            <div
              style={{
                fontFamily: T.body,
                fontSize: 15,
                color: T.muted,
                marginTop: 14,
                fontWeight: 500,
                maxWidth: 260,
              }}
            >
              Tap the court to score. Dink tracks serving, side-outs and the win — across singles
              and doubles.
            </div>
          </div>

          <div
            style={{
              fontFamily: T.body,
              fontSize: 12.5,
              color: T.muted,
              fontWeight: 600,
            }}
          >
            Dink · v1 — a friendlier way to keep score.
            <SiteLinks style={{ marginTop: 6, color: 'inherit', fontSize: 'inherit' }} />
          </div>
        </aside>
        <div className="dink-stage" style={{ background: screenBg }}>
          {children}
        </div>
      </div>
    </div>
  );
}
