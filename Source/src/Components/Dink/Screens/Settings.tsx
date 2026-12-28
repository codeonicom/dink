/* Settings.tsx — the Court Style IS the theme (re-skins the whole app). Below
 * it: an accent picker for the themeable styles (Court / Paper) or a "built-in
 * accent" note for the fixed ones (Neon / Glass / Split), then motion speed.
 * Per-match rules (game-to, win-by-2) live on the New-match screen, not here. */

import type { Settings } from '../../../Stores/useSettingsStore';
import type { AccentKey, PaperAccentKey } from '../../../Types/Game';
import { Paddle } from '../Atoms';
import { SKINS } from '../skins';
import { accent, ACCENT_PICKERS, accentInk, CONTACT_EMAIL, FIXED_ACCENTS, T } from '../theme';
import { Card, Label, Screen, Segmented, SiteLinks, TopBar } from '../UiKit';
import { RememberedPlayers } from './RememberedPlayers';
import { AccentPicker, ThemePicker } from './ThemePickers';

interface SettingsScreenProps {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onBack: () => void;
}
// Long because it is one page of sections, mostly inline styles.
export function SettingsScreen({ settings, onChange, onBack }: SettingsScreenProps) {
  const set = (patch: Partial<Settings>) => onChange(patch);
  const style = settings.courtStyle || 'court';
  const palette = ACCENT_PICKERS[style]; // undefined for fixed-accent styles
  const fixed = FIXED_ACCENTS[style];
  const accentVal = style === 'paper' ? settings.paperAccent : settings.accent;
  const pickAccent = (key: string) =>
    style === 'paper'
      ? set({ paperAccent: key as PaperAccentKey })
      : set({ accent: key as AccentKey });

  return (
    <Screen>
      <TopBar title="Settings" onBack={onBack} />

      <Label id="settings-theme">Theme</Label>
      <p
        style={{
          fontFamily: T.body,
          fontSize: 12.5,
          color: T.muted,
          margin: '-4px 0 12px',
          fontWeight: 500,
        }}
      >
        Sets the court and the whole app.
      </p>
      <ThemePicker
        value={style}
        onChange={(courtStyle) => set({ courtStyle })}
        labelledBy="settings-theme"
      />

      <Label id="settings-accent">Accent</Label>
      {palette ? (
        <AccentPicker
          palette={palette}
          value={accentVal}
          onChange={pickAccent}
          labelledBy="settings-accent"
        />
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            marginBottom: 24,
            padding: '12px 14px',
            background: T.soft,
            borderRadius: 14,
            border: `1px solid ${T.line}`,
          }}
        >
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 9,
              background: fixed?.c,
              flexShrink: 0,
              border: '1px solid rgba(255,255,255,.25)',
            }}
          />
          <span
            style={{
              fontFamily: T.body,
              fontSize: 13,
              fontWeight: 600,
              color: T.muted,
            }}
          >
            The {SKINS[style].label} theme uses a built-in accent.
          </span>
        </div>
      )}

      <Label id="settings-speed">Animation speed</Label>
      <Segmented
        labelledBy="settings-speed"
        value={settings.speed}
        onChange={(v) => set({ speed: v })}
        options={[
          { value: 'calm', label: 'Calm' },
          { value: 'default', label: 'Default' },
          { value: 'snappy', label: 'Snappy' },
        ]}
      />

      <RememberedPlayers />

      <Card
        style={{
          marginTop: 26,
          padding: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            background: accent,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Paddle size={16} color={accentInk} />
        </div>
        <div>
          <div
            style={{
              fontFamily: T.display,
              fontWeight: 800,
              fontSize: 14,
              color: T.ink,
            }}
          >
            Dink · v1
          </div>
          <div style={{ fontFamily: T.body, fontSize: 12.5, color: T.muted }}>
            A friendlier way to keep score.
          </div>
          <SiteLinks style={{ fontWeight: 700 }} />
          <div
            style={{
              fontFamily: T.body,
              fontSize: 12.5,
              color: T.muted,
              marginTop: 6,
              overflowWrap: 'anywhere',
            }}
          >
            Questions or problems:{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'inherit' }}>
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </Card>
    </Screen>
  );
}
