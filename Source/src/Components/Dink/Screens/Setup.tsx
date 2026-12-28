/* Setup.tsx — New Match setup: format, players (autocomplete), game-to, win-by-2. */

import { useState } from 'react';

import type { DoublesNames, Mode, Pair, Target, TeamIdx } from '../../../Types/Game';
import { DOUBLES_FALLBACK, SINGLES_FALLBACK } from '../../../Utils/roster';
import { AutocompleteField } from '../Autocomplete';
import { accentInk, T } from '../theme';
import { Btn, Icon, Label, Screen, Segmented, Toggle, TopBar } from '../UiKit';

export interface SetupInitial {
  mode: Mode;
  target: Target;
  winByTwo: boolean;
  singlesNames: Pair;
  doublesNames: DoublesNames;
}

export interface SetupResult {
  mode: Mode;
  names: Pair | DoublesNames;
  target: Target;
  winByTwo: boolean;
  servesFirst?: TeamIdx;
  singlesNames: Pair;
  doublesNames: DoublesNames;
}

interface SetupScreenProps {
  initial: SetupInitial;
  onBack: () => void;
  onStart: (result: SetupResult) => void;
}

// Long because it is the whole form in order, each control only a few lines.
export function SetupScreen({ initial, onBack, onStart }: SetupScreenProps) {
  const [mode, setMode] = useState<Mode>(initial.mode);
  const [s, setS] = useState<Pair>(initial.singlesNames);
  const [d, setD] = useState<DoublesNames>(initial.doublesNames);
  const [target, setTarget] = useState<Target>(initial.target);
  const [winByTwo, setWinByTwo] = useState(initial.winByTwo);
  const [servesFirst, setServesFirst] = useState<TeamIdx>(0);

  const start = () => {
    const clean: Pair | DoublesNames =
      mode === 'singles'
        ? (s.map((n, i) => n.trim() || SINGLES_FALLBACK[i]) as Pair)
        : (d.map(
            (tm, ti) => tm.map((n, i) => n.trim() || DOUBLES_FALLBACK[ti][i]) as Pair
          ) as DoublesNames);
    onStart({
      mode,
      names: clean,
      target,
      winByTwo,
      servesFirst,
      singlesNames: s,
      doublesNames: d,
    });
  };

  return (
    <Screen
      footer={
        <Btn onClick={start} style={{ fontSize: 17, padding: '18px 22px' }}>
          {Icon.bolt({ s: 18, c: accentInk })} Start match
        </Btn>
      }
    >
      <TopBar title="New match" onBack={onBack} />

      <Label id="setup-format">Format</Label>
      <Segmented
        labelledBy="setup-format"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'singles', label: 'Singles' },
          { value: 'doubles', label: 'Doubles' },
        ]}
      />

      <Label style={{ marginTop: 22 }}>Players</Label>
      {mode === 'singles' ? (
        <SinglesFields names={s} onChange={setS} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <TeamFields
            label="Team 1"
            names={d[0]}
            placeholders={DOUBLES_FALLBACK[0]}
            others={d[1]}
            onChange={(t) => setD([t, d[1]])}
          />
          <TeamFields
            label="Team 2"
            names={d[1]}
            placeholders={DOUBLES_FALLBACK[1]}
            others={d[0]}
            onChange={(t) => setD([d[0], t])}
          />
        </div>
      )}

      <ServesFirst mode={mode} singles={s} value={servesFirst} onChange={setServesFirst} />

      <Label id="setup-target" style={{ marginTop: 22 }}>
        Game to
      </Label>
      <Segmented
        labelledBy="setup-target"
        value={target}
        onChange={setTarget}
        options={[
          { value: 11, label: '11' },
          { value: 15, label: '15' },
          { value: 21, label: '21' },
        ]}
      />

      <WinByTwoRow on={winByTwo} onChange={setWinByTwo} />
    </Screen>
  );
}

function SinglesFields({ names, onChange }: { names: Pair; onChange: (names: Pair) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <AutocompleteField
        label="Player 1 name"
        value={names[0]}
        onChange={(v) => onChange([v, names[1]])}
        placeholder={SINGLES_FALLBACK[0]}
        exclude={[names[1]]}
      />
      <div
        style={{
          textAlign: 'center',
          fontFamily: T.display,
          fontWeight: 800,
          fontSize: 12,
          color: T.muted,
          letterSpacing: '.14em',
        }}
      >
        VS
      </div>
      <AutocompleteField
        label="Player 2 name"
        value={names[1]}
        onChange={(v) => onChange([names[0], v])}
        placeholder={SINGLES_FALLBACK[1]}
        exclude={[names[0]]}
      />
    </div>
  );
}

interface ServesFirstProps {
  mode: Mode;
  singles: Pair;
  value: TeamIdx;
  onChange: (team: TeamIdx) => void;
}
function ServesFirst({ mode, singles, value, onChange }: ServesFirstProps) {
  const name = (i: TeamIdx): string =>
    mode === 'doubles' ? `Team ${i + 1}` : singles[i].trim() || SINGLES_FALLBACK[i];

  return (
    <>
      <Label id="setup-serves" style={{ marginTop: 22 }}>
        Serves first
      </Label>
      <Segmented<TeamIdx>
        labelledBy="setup-serves"
        value={value}
        onChange={onChange}
        options={[
          { value: 0, label: name(0) },
          { value: 1, label: name(1) },
        ]}
      />
      {mode === 'doubles' && (
        <p style={{ fontFamily: T.body, fontSize: 12.5, color: T.muted, marginTop: 8 }}>
          In doubles each team’s first name starts in the right-hand court.
        </p>
      )}
    </>
  );
}

function WinByTwoRow({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 16,
        padding: '4px 2px',
      }}
    >
      <div>
        <div
          id="setup-win-by-two"
          style={{ fontFamily: T.display, fontWeight: 800, fontSize: 14.5, color: T.ink }}
        >
          Win by 2
        </div>
        <div style={{ fontFamily: T.body, fontSize: 12.5, color: T.muted }}>
          Keep playing until a 2-point lead
        </div>
      </div>
      <Toggle on={on} onChange={onChange} labelledBy="setup-win-by-two" />
    </div>
  );
}

interface TeamFieldsProps {
  label: string;
  names: Pair;
  placeholders: Pair;
  others?: string[];
  onChange: (names: Pair) => void;
}
function TeamFields({ label, names, placeholders, others = [], onChange }: TeamFieldsProps) {
  return (
    <div>
      <h3
        style={{
          fontFamily: T.display,
          fontWeight: 800,
          fontSize: 12.5,
          color: T.ink,
          marginBottom: 7,
        }}
      >
        {label}
      </h3>
      <div style={{ display: 'flex', gap: 8 }}>
        <AutocompleteField
          label={`${label} first player`}
          value={names[0]}
          onChange={(v) => onChange([v, names[1]])}
          placeholder={placeholders[0]}
          exclude={[names[1], ...others]}
        />
        <AutocompleteField
          label={`${label} second player`}
          value={names[1]}
          onChange={(v) => onChange([names[0], v])}
          placeholder={placeholders[1]}
          exclude={[names[0], ...others]}
        />
      </div>
    </div>
  );
}
