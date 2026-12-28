/* Home.tsx — Dink wordmark, hero line, the way back into a live match, New
 * match, recent matches. */

import { useState } from 'react';

import type { LiveSummary } from '../../../Stores/useMatchStore';
import { useLiveSummary } from '../../../Stores/useMatchStore';
import type { MatchRecord } from '../../../Types/Game';
import { Paddle } from '../Atoms';
import { ConfirmPrompt } from '../ConfirmPrompt';
import { accent, accentInk, chrome, HIT_SIZE, T } from '../theme';
import { Btn, Card, Icon, Screen, SiteLinks } from '../UiKit';
import { MatchRow } from './MatchRow';
import { ResumeCard } from './ResumeCard';

/** Finished matches shown on Home. */
const RECENT_LIMIT = 3;

interface HomeScreenProps {
  history: MatchRecord[];
  onNew: () => void;
  onResume: () => void;
  onHistory: () => void;
  onRules: () => void;
  onOpenSettings: () => void;
}
export function HomeScreen({
  history,
  onNew,
  onResume,
  onHistory,
  onRules,
  onOpenSettings,
}: HomeScreenProps) {
  const live = useLiveSummary();

  return (
    <Screen>
      <HomeHeader onOpenSettings={onOpenSettings} />

      <div className="dink-home-hero" style={{ marginTop: 26 }}>
        <p
          style={{
            fontFamily: T.display,
            fontWeight: 900,
            fontSize: 34,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: T.ink,
            textWrap: 'balance',
          }}
        >
          Keep score,
          <br />
          not the arguments.
        </p>
        <p
          style={{
            fontFamily: T.body,
            fontSize: 15,
            color: T.muted,
            marginTop: 10,
            fontWeight: 500,
          }}
        >
          Tap the court to score. Dink tracks serving, side-outs and the win.
        </p>
      </div>

      <HomeActions live={live} onNew={onNew} onResume={onResume} onRules={onRules} />
      <RecentMatches history={history} onHistory={onHistory} />

      <SiteLinks className="dink-home-links" style={{ marginTop: 28, justifyContent: 'center' }} />
    </Screen>
  );
}

function HomeHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', minHeight: HIT_SIZE }}>
      <div className="dink-home-mark" style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 11,
            background: accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Paddle size={15} color={accentInk} />
        </div>
        <h1
          style={{
            fontFamily: T.display,
            fontWeight: 900,
            fontSize: 23,
            letterSpacing: '-0.02em',
            color: T.ink,
          }}
        >
          Dink
        </h1>
      </div>
      <button
        type="button"
        onClick={onOpenSettings}
        aria-label="Settings"
        style={{ ...chrome(T.muted), marginLeft: 'auto', marginRight: -10 }}
      >
        <span style={{ fontSize: 20 }}>⚙</span>
      </button>
    </header>
  );
}

interface HomeActionsProps {
  live: LiveSummary | null;
  onNew: () => void;
  onResume: () => void;
  onRules: () => void;
}
/** Resume leads while a match is unfinished; starting another then asks first. */
function HomeActions({ live, onNew, onResume, onRules }: HomeActionsProps) {
  const [asking, setAsking] = useState(false);

  return (
    <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {live && <ResumeCard live={live} onResume={onResume} />}
      <Btn
        kind={live ? 'ghost' : 'primary'}
        onClick={live ? () => setAsking(true) : onNew}
        style={{ fontSize: 17, padding: '18px 22px', marginTop: live ? 6 : 0 }}
      >
        {Icon.plus({ s: 20 })} New match
      </Btn>
      <Btn
        kind="ghost"
        onClick={onRules}
        style={{ fontSize: 15, padding: '14px 22px', whiteSpace: 'nowrap' }}
      >
        {Icon.book({ s: 18, c: T.ink })} How to play
      </Btn>
      {asking && live && (
        <ConfirmPrompt
          title="Start a new match?"
          body={`A match is in progress at ${live.score[0]}–${live.score[1]}. Starting a new one discards it.`}
          confirmLabel="New match"
          onConfirm={onNew}
          onCancel={() => setAsking(false)}
        />
      )}
    </div>
  );
}

function RecentMatches({ history, onHistory }: { history: MatchRecord[]; onHistory: () => void }) {
  const recent = history.slice(0, RECENT_LIMIT);

  return (
    <section aria-labelledby="home-recent" style={{ marginTop: 20 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: HIT_SIZE,
          marginBottom: 4,
        }}
      >
        <h2
          id="home-recent"
          style={{ fontFamily: T.display, fontWeight: 800, fontSize: 15, color: T.ink }}
        >
          Recent
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onHistory}
            style={{
              background: 'none',
              border: 0,
              cursor: 'pointer',
              minHeight: HIT_SIZE,
              padding: '0 10px',
              marginRight: -10,
              fontFamily: T.body,
              fontWeight: 700,
              fontSize: 13,
              color: accent,
            }}
          >
            View all
          </button>
        )}
      </div>

      {recent.length === 0 ? (
        <NoGames />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {recent.map((rec) => (
            <MatchRow key={rec.id} rec={rec} onClick={onHistory} />
          ))}
        </div>
      )}
    </section>
  );
}

function NoGames() {
  return (
    <Card style={{ padding: '30px 22px', textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, opacity: 0.5 }}>
        {Icon.clock({ s: 26, c: T.muted })}
      </div>
      <div style={{ fontFamily: T.display, fontWeight: 800, fontSize: 15, color: T.ink }}>
        No games yet
      </div>
      <div style={{ fontFamily: T.body, fontSize: 13.5, color: T.muted, marginTop: 4 }}>
        Your finished matches show up here.
      </div>
    </Card>
  );
}
