/* CourtLines.tsx — the painted lines: the standard court and the Paper style's. */

import type { CSSProperties } from 'react';

import type { Skin } from '../skins';

const SVG_STYLE: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

export function CourtLines({ lines }: { lines: Skin['lines'] }) {
  return lines.kind === 'paper' ? (
    <PaperCourtLines lines={lines} />
  ) : (
    <StandardCourtLines lines={lines} />
  );
}

function PaperCourtLines({ lines }: { lines: Skin['lines'] }) {
  const s = lines.stroke;

  return (
    <svg style={SVG_STYLE} viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="84" width="100" height="32" fill={lines.kitchenFill} />
      <line
        x1="0"
        y1="84"
        x2="100"
        y2="84"
        stroke={s}
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="0"
        y1="116"
        x2="100"
        y2="116"
        stroke={s}
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="50"
        y1="0"
        x2="50"
        y2="84"
        stroke={s}
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="50"
        y1="116"
        x2="50"
        y2="200"
        stroke={s}
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function StandardCourtLines({ lines }: { lines: Skin['lines'] }) {
  const s = lines.stroke;

  return (
    <svg style={SVG_STYLE} viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
      <rect
        x="6"
        y="6"
        width="88"
        height="188"
        fill="none"
        stroke={s}
        strokeWidth="0.7"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="6"
        y1="84"
        x2="94"
        y2="84"
        stroke={s}
        strokeWidth="0.7"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="6"
        y1="116"
        x2="94"
        y2="116"
        stroke={s}
        strokeWidth="0.7"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="50"
        y1="6"
        x2="50"
        y2="84"
        stroke={s}
        strokeWidth="0.7"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="50"
        y1="116"
        x2="50"
        y2="194"
        stroke={s}
        strokeWidth="0.7"
        vectorEffect="non-scaling-stroke"
      />
      <rect x="6" y="84" width="88" height="32" fill={lines.kitchenFill} />
    </svg>
  );
}
