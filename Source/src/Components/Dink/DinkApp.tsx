/* DinkApp.tsx — the Dink app shell: screen routing, per-style theming, settings
 * + history persistence, match lifecycle. Rendered full-screen at "/".
 *
 * The selected Court Style themes the WHOLE app (see `useAppTheme`). */

import './dink.css';

import { useEffect, useLayoutEffect } from 'react';

import { useAppTheme } from '../../Hooks/useAppTheme';
import { useDocumentTitle } from '../../Hooks/useDocumentTitle';
import { type HistoryEntry, useScreenHistory } from '../../Hooks/useScreenHistory';
import { HISTORY_LIMIT, useHistoryStore } from '../../Stores/useHistoryStore';
import { selectHasLiveMatch, selectHasProgress, useMatchStore } from '../../Stores/useMatchStore';
import { useSettingsStore } from '../../Stores/useSettingsStore';
import { AppFrame } from './Frame';
import { RulesScreen } from './Rules';
import { CompleteScreen } from './Screens/Complete';
import { HistoryScreen } from './Screens/History';
import { HomeScreen } from './Screens/Home';
import { PlayScreen } from './Screens/Play';
import { SettingsScreen } from './Screens/Settings';
import type { SetupResult } from './Screens/Setup';
import { SetupScreen } from './Screens/Setup';
import { SKINS } from './skins';
import { FLIP_MS, SPEEDS, T } from './theme';

type ScreenName = 'home' | 'rules' | 'setup' | 'play' | 'complete' | 'history' | 'settings';

/** Where a load starts. An unfinished match reopens on the court (unless Settings
 * was open over it); otherwise a reload stays on the screen it was on, as long as
 * what that screen showed is still held. */
function initialScreen(entry: HistoryEntry<ScreenName> | null): ScreenName {
  const match = useMatchStore.getState();
  const was = entry?.screen ?? 'home';
  if (selectHasLiveMatch(match)) return was === 'settings' && entry!.depth > 1 ? was : 'play';
  const gone = (was === 'play' && !match.state) || (was === 'complete' && !match.result);

  return gone ? 'home' : was;
}

// Long because it is the one place that wires every screen to the match lifecycle.
export function DinkApp() {
  useDocumentTitle('Dink · Pickleball Scorekeeper');

  const settings = useSettingsStore();
  const matches = useHistoryStore((s) => s.matches).slice(0, HISTORY_LIMIT);
  const clearMatches = useHistoryStore((s) => s.clearMatches);
  const seedRoster = useHistoryStore((s) => s.seedRoster);

  const startMatch = useMatchStore((s) => s.start);
  const resetMatch = useMatchStore((s) => s.reset);
  const undoRally = useMatchStore((s) => s.undo);
  const discardMatch = useMatchStore((s) => s.discard);
  const result = useMatchStore((s) => s.result);
  const hasMatch = useMatchStore((s) => s.state != null);

  const { screen, go, open, back } = useScreenHistory<ScreenName>('home', initialScreen);

  useAppTheme(settings);

  // Arriving Home by any route (button, back gesture) keeps the match for
  // resuming, but drops one with no rally played. Before paint, so no card flashes.
  useLayoutEffect(() => {
    if (screen !== 'home') return;
    const match = useMatchStore.getState();
    if (selectHasLiveMatch(match) && !selectHasProgress(match)) discardMatch();
  }, [screen, discardMatch]);

  // One-time: backfill the player catalogue from past matches.
  useEffect(() => {
    seedRoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seeds the roster once, on mount
  }, []);

  const skin = SKINS[settings.courtStyle] || SKINS.court;
  const flipMs = SPEEDS[settings.speed] || FLIP_MS;

  const handleStart = (cfg: SetupResult) => {
    settings.update({
      lastMode: cfg.mode,
      singlesNames: cfg.singlesNames,
      doublesNames: cfg.doublesNames,
      target: cfg.target,
      winByTwo: cfg.winByTwo,
    });
    startMatch({
      mode: cfg.mode,
      names: cfg.names,
      target: cfg.target,
      winByTwo: cfg.winByTwo,
      servesFirst: cfg.servesFirst,
    });
    go('play');
  };

  const handleRematch = () => {
    resetMatch();
    go('play');
  };

  const handleUndoLast = () => {
    undoRally();
    go('play');
  };

  const setupInitial = {
    mode: settings.lastMode,
    target: settings.target,
    winByTwo: settings.winByTwo,
    singlesNames: settings.singlesNames,
    doublesNames: settings.doublesNames,
  };

  const home = (
    <HomeScreen
      history={matches}
      onNew={() => go('setup')}
      onResume={() => go('play')}
      onHistory={() => go('history')}
      onRules={() => go('rules')}
      onOpenSettings={() => go('settings')}
    />
  );

  // A history entry can outlive what it showed (forward after a discard): show Home.
  const shown: ScreenName =
    (screen === 'play' && !hasMatch) || (screen === 'complete' && !result) ? 'home' : screen;

  let body: React.ReactNode;
  if (shown === 'rules') body = <RulesScreen onBack={back} />;
  else if (shown === 'setup')
    body = <SetupScreen initial={setupInitial} onBack={back} onStart={handleStart} />;
  else if (shown === 'play')
    body = (
      <PlayScreen
        skin={skin}
        flipMs={flipMs}
        onExit={() => go('home')}
        onNewMatch={() => go('setup')}
        onFinish={() => go('complete')}
        onSettings={() => open('settings')}
      />
    );
  else if (shown === 'complete' && result)
    body = (
      <CompleteScreen
        rec={result}
        scoreType={skin.score}
        onRematch={handleRematch}
        onNew={() => go('setup')}
        onHome={() => go('home')}
        onUndoLast={handleUndoLast}
      />
    );
  else if (shown === 'history')
    body = <HistoryScreen history={matches} onBack={back} onClear={clearMatches} />;
  else if (shown === 'settings')
    body = (
      <SettingsScreen
        settings={settings}
        onChange={(patch) => settings.update(patch)}
        onBack={back}
      />
    );
  else body = home;

  const screenBg = shown === 'complete' ? T.celebrate : shown === 'play' ? skin.screenBg : T.bg;

  return <AppFrame screenBg={screenBg}>{body}</AppFrame>;
}
