/* History.tsx — every finished match, newest first (persisted). */

import { useState } from 'react';

import type { MatchRecord } from '../../../Types/Game';
import { ConfirmPrompt } from '../ConfirmPrompt';
import { HIT_SIZE, T } from '../theme';
import { Card, Icon, Screen, TopBar } from '../UiKit';
import { MatchRow } from './MatchRow';

interface HistoryScreenProps {
  history: MatchRecord[];
  onBack: () => void;
  onClear: () => void;
}
export function HistoryScreen({ history, onBack, onClear }: HistoryScreenProps) {
  const [asking, setAsking] = useState(false);
  const count = history.length;

  const clear = () => {
    setAsking(false);
    onClear();
  };

  return (
    <Screen>
      <TopBar
        title="History"
        onBack={onBack}
        right={
          count > 0 ? (
            <button
              type="button"
              onClick={() => setAsking(true)}
              style={{
                background: 'none',
                border: 0,
                cursor: 'pointer',
                minWidth: HIT_SIZE,
                minHeight: HIT_SIZE,
                fontFamily: T.body,
                fontWeight: 700,
                fontSize: 13,
                color: T.muted,
              }}
            >
              Clear
            </button>
          ) : undefined
        }
      />
      {count === 0 ? (
        <NothingYet />
      ) : (
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 10, listStyle: 'none' }}>
          {history.map((rec: MatchRecord) => (
            <li key={rec.id}>
              <MatchRow rec={rec} />
            </li>
          ))}
        </ul>
      )}
      {asking && (
        <ConfirmPrompt
          title={count === 1 ? 'Delete this match?' : `Delete all ${count} matches?`}
          body="This can’t be undone. Remembered player names are kept; you can remove them in Settings, under Remembered players."
          confirmLabel="Delete"
          onConfirm={clear}
          onCancel={() => setAsking(false)}
        />
      )}
    </Screen>
  );
}

function NothingYet() {
  return (
    <Card style={{ padding: '40px 22px', textAlign: 'center', marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12, opacity: 0.5 }}>
        {Icon.list({ s: 28, c: T.muted })}
      </div>
      <div style={{ fontFamily: T.display, fontWeight: 800, fontSize: 16, color: T.ink }}>
        Nothing here yet
      </div>
      <div style={{ fontFamily: T.body, fontSize: 13.5, color: T.muted, marginTop: 5 }}>
        Play a match and it’ll be saved automatically.
      </div>
    </Card>
  );
}
