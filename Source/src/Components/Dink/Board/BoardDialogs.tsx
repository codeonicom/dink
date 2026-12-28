/* BoardDialogs.tsx — whichever dialog is open over the court. */

import type { MatchView } from '../../../Stores/useMatchStore';
import { ConfirmDialog } from '../Overlays';
import { RulesSheet } from '../Rules';
import type { Skin } from '../skins';
import { NameEditor } from './NameEditor';

export type BoardDialog = 'leave' | 'new' | 'rules' | 'names';

const CONFIRM = {
  leave: {
    title: 'Leave this match?',
    body: 'Your match is kept. You can pick it up again from Home.',
    confirmLabel: 'Leave',
  },
  new: {
    title: 'Start a new match?',
    body: 'This match is replaced when you start the new one.',
    confirmLabel: 'New match',
  },
};

interface BoardDialogsProps {
  m: MatchView;
  sk: Skin;
  open: BoardDialog | null;
  onClose: () => void;
  onExit: () => void;
  onNewMatch: () => void;
}
export function BoardDialogs({ m, sk, open, onClose, onExit, onNewMatch }: BoardDialogsProps) {
  if (!open) return null;
  if (open === 'rules') return <RulesSheet mode={m.mode} onClose={onClose} />;
  if (open === 'names') return <NameEditor m={m} skin={sk} onClose={onClose} />;

  return (
    <ConfirmDialog
      skin={sk}
      {...CONFIRM[open]}
      onCancel={onClose}
      onConfirm={() => {
        onClose();
        if (open === 'leave') onExit();
        else onNewMatch();
      }}
    />
  );
}
