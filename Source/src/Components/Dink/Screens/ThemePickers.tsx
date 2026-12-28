/* ThemePickers.tsx — the Court Style and accent choices on Settings. */

import type { SkinId } from '../../../Types/Game';
import { radioProps } from '../radioKeys';
import { SKIN_ORDER, SKINS } from '../skins';
import type { Palette } from '../theme';
import { accent, T } from '../theme';

interface ThemePickerProps {
  value: SkinId;
  onChange: (style: SkinId) => void;
  labelledBy: string;
}
export function ThemePicker({ value, onChange, labelledBy }: ThemePickerProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: 10,
        marginBottom: 24,
      }}
    >
      {SKIN_ORDER.map((key: SkinId) => {
        const sk = SKINS[key];
        const on = value === key;

        return (
          <button
            key={key}
            type="button"
            {...radioProps(SKIN_ORDER, value, key, onChange)}
            style={{
              border: 0,
              cursor: 'pointer',
              background: 'transparent',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span
              style={{
                width: '100%',
                height: 52,
                borderRadius: 12,
                background: sk.swatch,
                border: `1.5px solid ${T.edge}`,
                boxShadow: on
                  ? `0 0 0 3px ${T.bgSolid}, 0 0 0 5px ${accent}`
                  : '0 2px 0 rgba(20,24,26,.1)',
                transition: 'box-shadow .15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {sk.swatchDot && (
                <span
                  style={{ width: 13, height: 13, borderRadius: '50%', background: sk.swatchDot }}
                />
              )}
            </span>
            <span
              style={{
                fontFamily: T.body,
                fontWeight: on ? 800 : 700,
                fontSize: 11.5,
                color: on ? T.ink : T.muted,
              }}
            >
              {sk.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface AccentPickerProps {
  palette: Record<string, Palette>;
  value: string;
  onChange: (key: string) => void;
  labelledBy: string;
}
export function AccentPicker({ palette, value, onChange, labelledBy }: AccentPickerProps) {
  const keys = Object.keys(palette);
  const chosen = value || keys[0];

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      style={{ display: 'flex', gap: 12, marginBottom: 24 }}
    >
      {Object.entries(palette).map(([key, p]) => {
        const on = chosen === key;

        return (
          <button
            key={key}
            type="button"
            {...radioProps(keys, chosen, key, onChange)}
            style={{
              flex: 1,
              border: 0,
              cursor: 'pointer',
              background: 'transparent',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span
              style={{
                width: '100%',
                height: 46,
                borderRadius: 14,
                background: p.c,
                boxShadow: on
                  ? `0 0 0 3px ${T.bgSolid}, 0 0 0 5px ${p.c}`
                  : '0 2px 0 rgba(20,24,26,.1)',
                transition: 'box-shadow .15s ease',
              }}
            />
            <span
              style={{
                fontFamily: T.body,
                fontWeight: on ? 800 : 700,
                fontSize: 12,
                color: on ? T.ink : T.muted,
              }}
            >
              {p.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
