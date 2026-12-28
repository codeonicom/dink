/* NameEditor.tsx — rename players during a match, away from the scoring area. A
 * field left empty keeps the name it had. */

import { useState } from 'react';

import { useModal } from '../../../Hooks/useModal';
import type { MatchView } from '../../../Stores/useMatchStore';
import type { DoublesNames, Pair, TeamIdx } from '../../../Types/Game';
import { clipText } from '../../../Utils/graphemes';
import { DialogButton, DialogShell } from '../Overlays';
import type { Skin } from '../skins';
import { NAME_MAX_LENGTH, T } from '../theme';

interface Field {
  key: string;
  team: TeamIdx;
  player: number | null;
  label: string;
  was: string;
}

function fieldsOf(m: MatchView): Field[] {
  const teams = [0, 1] as TeamIdx[];
  const side = (t: TeamIdx) => (t === 0 ? 'Bottom' : 'Top');
  if (m.mode === 'singles') {
    return teams.map((team) => ({
      key: `${team}`,
      team,
      player: null,
      label: `${side(team)} of court`,
      was: (m.names as Pair)[team],
    }));
  }

  return teams.flatMap((team) =>
    (m.names as DoublesNames)[team].map((was, player) => ({
      key: `${team}-${player}`,
      team,
      player,
      label: `${side(team)} of court, player ${player + 1}`,
      was,
    }))
  );
}

interface NameEditorProps {
  m: MatchView;
  skin: Skin;
  onClose: () => void;
}
export function NameEditor({ m, skin, onClose }: NameEditorProps) {
  const [fields] = useState(() => fieldsOf(m));
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.was]))
  );
  const { titleId, dialogProps } = useModal<HTMLFormElement>(onClose);
  const set = (key: string, value: string) => setDraft((d) => ({ ...d, [key]: value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    fields.forEach((f) => {
      const name = draft[f.key].trim();
      if (!name || name === f.was) return;
      if (f.player == null) m.setName(f.team, name);
      else m.setName(f.team, f.player, name);
    });
    onClose();
  };

  return (
    <DialogShell skin={skin}>
      <form {...dialogProps} onSubmit={save} className="dink-dialog">
        <h2 id={titleId} className="dink-dialog-title">
          Player names
        </h2>
        {fields.map((f) => (
          <label
            key={f.key}
            style={{
              display: 'block',
              textAlign: 'left',
              marginTop: 12,
              fontFamily: T.body,
              fontSize: 13,
              fontWeight: 700,
              color: T.muted,
            }}
          >
            {f.label}
            <input
              value={draft[f.key]}
              autoComplete="off"
              spellCheck={false}
              onFocus={(e) => e.target.select()}
              onChange={(e) => set(f.key, clipText(e.target.value, NAME_MAX_LENGTH))}
              onBlur={() => {
                if (!draft[f.key].trim()) set(f.key, f.was);
              }}
              style={{
                display: 'block',
                width: '100%',
                boxSizing: 'border-box',
                minHeight: 44,
                marginTop: 4,
                padding: '8px 12px',
                fontFamily: T.body,
                fontSize: 16,
                fontWeight: 600,
                color: T.ink,
                background: T.soft,
                border: `1px solid ${T.edge}`,
                borderRadius: 12,
              }}
            />
          </label>
        ))}
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <DialogButton onClick={onClose}>Cancel</DialogButton>
          <DialogButton type="submit" primary>
            Save names
          </DialogButton>
        </div>
      </form>
    </DialogShell>
  );
}
