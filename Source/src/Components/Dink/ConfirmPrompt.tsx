/* ConfirmPrompt.tsx — the confirmation dialog for the screens around the court. */

import { useSettingsStore } from '../../Stores/useSettingsStore';
import { ConfirmDialog } from './Overlays';
import { SKINS } from './skins';

interface ConfirmPromptProps {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}
export function ConfirmPrompt(props: ConfirmPromptProps) {
  const style = useSettingsStore((s) => s.courtStyle);

  return <ConfirmDialog skin={SKINS[style] ?? SKINS.court} cancelLabel="Cancel" {...props} />;
}
