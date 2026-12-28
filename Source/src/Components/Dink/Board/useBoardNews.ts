/* useBoardNews.ts — reacts to each rally: the banner for a change of serve or an
 * undo, and the sentence for the screen reader's live region. */

import { useEffect, useRef, useState } from 'react';

import type { MatchView } from '../../../Stores/useMatchStore';
import { announceFromEvent, calloutString, singlesCallout } from '../../../Utils/courtView';
import type { useAnnounce } from '../anim';
import { servingTeamOf, spoken } from './call';

export interface LiveMessage {
  /** Changes with every message, so a repeated sentence is read again. */
  id: number;
  text: string;
}

export function useBoardNews(m: MatchView, banner: ReturnType<typeof useAnnounce>): LiveMessage {
  const seq = m.event?.seq ?? 0;
  const last = useRef(seq);
  const [live, setLive] = useState<LiveMessage>({ id: 0, text: '' });

  useEffect(() => {
    const before = last.current;
    last.current = seq;
    if (seq === before) return;
    const undone = seq < before;
    const call = m.mode === 'singles' ? singlesCallout(m) : calloutString(m);
    const copy = undone
      ? { title: 'Undone', body: call, team: servingTeamOf(m) }
      : announceFromEvent(m.event);
    if (copy) banner.show(copy);
    setLive((s) => ({ id: s.id + 1, text: spoken(m, undone) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a rally or an undo (a new seq) is news, not a rename; banner is a new object every render
  }, [seq]);

  return live;
}
