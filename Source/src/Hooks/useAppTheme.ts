import { useEffect } from 'react';

import type { AccentSettings } from '../Components/Dink/theme';
import { APP_THEMES, resolveAccent } from '../Components/Dink/theme';

/** The Court Style themes the whole app: write its tokens and accent to the CSS
 * variables `theme.ts` reads, and its solid colour to the browser's bar. */
export function useAppTheme(theme: AccentSettings): void {
  const { courtStyle, accent, paperAccent } = theme;

  useEffect(() => {
    const a = resolveAccent({ courtStyle, accent, paperAccent });
    const th = APP_THEMES[courtStyle] || APP_THEMES.court;
    const root = document.documentElement.style;
    root.setProperty('--accent', a.c);
    root.setProperty('--accent-ink', a.ink);
    root.setProperty('--app-bg', th.bg);
    root.setProperty('--app-bar', th.bar);
    root.setProperty('--app-card', th.card);
    root.setProperty('--app-ink', th.ink);
    root.setProperty('--app-muted', th.muted);
    root.setProperty('--app-line', th.line);
    root.setProperty('--app-soft', th.soft);
    root.setProperty('--app-frame', th.frame);
    root.setProperty('--app-celebrate', th.celebrate);
    root.setProperty('--app-card-blur', th.blur);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th.bar);
  }, [courtStyle, accent, paperAccent]);
}
