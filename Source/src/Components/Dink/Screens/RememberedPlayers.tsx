/* RememberedPlayers.tsx — the names suggested on New match, each removable. */

import { useEffect, useRef, useState } from 'react';

import { useHistoryStore } from '../../../Stores/useHistoryStore';
import { ConfirmPrompt } from '../ConfirmPrompt';
import { HIT_SIZE, T } from '../theme';
import { Btn, Label } from '../UiKit';

export function RememberedPlayers() {
  const roster = useHistoryStore((s) => s.roster);
  const removePlayer = useHistoryStore((s) => s.removePlayer);
  const clearPlayers = useHistoryStore((s) => s.clearPlayers);
  const [asking, setAsking] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  /** A removed button takes the focus with it: where it goes once the list redraws. */
  const focusNext = useRef<number | null>(null);

  useEffect(() => {
    const index = focusNext.current;
    if (index === null) return;
    focusNext.current = null;
    const buttons = sectionRef.current?.querySelectorAll<HTMLElement>('li button');
    const next = buttons?.[Math.min(index, buttons.length - 1)];
    (next ?? sectionRef.current)?.focus();
  }, [roster]);

  const remove = (name: string, index: number) => {
    focusNext.current = index;
    removePlayer(name);
  };
  const forgetAll = () => {
    focusNext.current = 0;
    setAsking(false);
    clearPlayers();
  };

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="settings-players"
      style={{ marginTop: 26, outline: 'none' }}
    >
      <Label id="settings-players">Remembered players</Label>
      <p style={{ fontFamily: T.body, fontSize: 12.5, color: T.muted, fontWeight: 500 }}>
        {roster.length
          ? 'Suggested as you type a name on New match.'
          : 'No players yet. Names you play with appear here.'}
      </p>
      {roster.length > 0 && (
        <>
          <ul style={{ listStyle: 'none', margin: '6px 0 10px' }}>
            {roster.map((p, i) => (
              <PlayerRow key={p.name} name={p.name} onRemove={() => remove(p.name, i)} />
            ))}
          </ul>
          <Btn kind="ghost" onClick={() => setAsking(true)} style={{ fontSize: 14, padding: 12 }}>
            Forget all
          </Btn>
        </>
      )}
      {asking && (
        <ConfirmPrompt
          title="Forget all players?"
          body="Their names stop being suggested. Match history is kept."
          confirmLabel="Forget all"
          onConfirm={forgetAll}
          onCancel={() => setAsking(false)}
        />
      )}
    </section>
  );
}

function PlayerRow({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        borderBottom: `1px solid ${T.line}`,
        fontFamily: T.body,
        fontWeight: 700,
        fontSize: 14.5,
        color: T.ink,
      }}
    >
      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{name}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
        style={{
          background: 'none',
          border: 0,
          cursor: 'pointer',
          minHeight: HIT_SIZE,
          padding: '0 4px 0 12px',
          fontFamily: T.body,
          fontWeight: 700,
          fontSize: 13,
          color: T.muted,
        }}
      >
        Remove
      </button>
    </li>
  );
}
