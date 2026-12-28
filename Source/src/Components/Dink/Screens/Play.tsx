/* Play.tsx — thin live-match screen: reads the match view, renders the board. */

import { useWakeLock } from '../../../Hooks/useWakeLock';
import { useMatchView } from '../../../Stores/useMatchStore';
import { Scoreboard } from '../Scoreboard';
import type { Skin } from '../skins';

interface PlayScreenProps {
  skin: Skin;
  flipMs: number;
  onExit: () => void;
  onNewMatch: () => void;
  onFinish: () => void;
  onSettings: () => void;
}
export function PlayScreen({
  skin,
  flipMs,
  onExit,
  onNewMatch,
  onFinish,
  onSettings,
}: PlayScreenProps) {
  const m = useMatchView();
  useWakeLock(m != null && !m.isOver);
  if (!m) return null;

  return (
    <Scoreboard
      m={m}
      skin={skin}
      flipMs={flipMs}
      onExit={onExit}
      onNewMatch={onNewMatch}
      onFinish={onFinish}
      onSettings={onSettings}
    />
  );
}
