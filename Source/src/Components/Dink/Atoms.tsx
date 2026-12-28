/* Atoms.tsx — the paddle glyph. */

import type { CSSProperties } from 'react';

interface PaddleProps {
  size?: number;
  color?: string;
  number?: number;
  inkColor?: string;
  style?: CSSProperties;
}

export function Paddle({
  size = 20,
  color = 'currentColor',
  number,
  inkColor = '#fff',
  style,
}: PaddleProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.45)}
      viewBox="0 0 18 26"
      style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle', ...style }}
    >
      <rect x="0.6" y="0.6" width="16.8" height="17.6" rx="7.6" fill={color} />
      <rect x="7.4" y="18" width="3.2" height="2.4" fill={color} />
      <rect x="6" y="20.2" width="6" height="5.2" rx="1.5" fill={color} />
      {number != null && (
        <text
          x="9"
          y="13"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={inkColor}
          fontFamily="inherit"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {number}
        </text>
      )}
    </svg>
  );
}
