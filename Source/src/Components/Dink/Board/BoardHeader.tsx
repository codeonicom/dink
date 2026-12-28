/* BoardHeader.tsx — Home and How to play on the left; names, Settings and a
 * deliberately quiet New match on the right. */

import type { CSSProperties, ReactNode } from 'react';

import type { Skin } from '../skins';
import { Icon } from '../UiKit';

/** Smallest touch target on the play screen, in px. */
export const TOUCH_TARGET = 44;

interface BoardHeaderProps {
  sk: Skin;
  onHome: () => void;
  onHelp: () => void;
  onNames: () => void;
  onSettings?: () => void;
  onNew: () => void;
}
export function BoardHeader({ sk, onHome, onHelp, onNames, onSettings, onNew }: BoardHeaderProps) {
  const ink = sk.header.plainInk;

  return (
    <header className="dink-board-head">
      <HeaderButton sk={sk} label="Home" onClick={onHome}>
        {Icon.home({ s: 20, c: ink })}
      </HeaderButton>
      <HeaderButton sk={sk} label="How to play" onClick={onHelp}>
        {Icon.help({ s: 20, c: ink })}
      </HeaderButton>
      <span className="dink-board-gap" />
      <HeaderButton sk={sk} label="Edit player names" onClick={onNames}>
        <Glyph d="M5 19h3l10-10-3-3L5 16v3zM13.5 7.5l3 3" />
      </HeaderButton>
      {onSettings && (
        <HeaderButton sk={sk} label="Settings" onClick={onSettings}>
          <Glyph d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5" />
        </HeaderButton>
      )}
      <HeaderButton sk={sk} label="New match" onClick={onNew} quiet>
        <Glyph d="M12 5v14M5 12h14" />
      </HeaderButton>
    </header>
  );
}

interface HeaderButtonProps {
  sk: Skin;
  label: string;
  onClick: () => void;
  quiet?: boolean;
  children: ReactNode;
}
function HeaderButton({ sk, label, onClick, quiet, children }: HeaderButtonProps) {
  const style: CSSProperties = {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 0,
    padding: 0,
    cursor: 'pointer',
    borderRadius: 999,
    background: quiet ? 'transparent' : sk.header.plainBg,
    color: quiet ? sk.header.text : sk.header.plainInk,
    boxShadow: quiet ? 'none' : sk.header.btnShadow,
  };

  return (
    <button onClick={onClick} aria-label={label} title={label} className="dink-btn" style={style}>
      {children}
    </button>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
