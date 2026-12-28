/* register.ts — starts the service worker in a production build. */

import type { KeepFonts } from './messages';

const KEEP_FONTS: KeepFonts = 'keep-fonts';

async function register(): Promise<void> {
  await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
    updateViaCache: 'none',
  });
  const { active } = await navigator.serviceWorker.ready;
  await document.fonts.ready;
  const urls = performance.getEntriesByType('resource').map((entry) => entry.name);
  active?.postMessage({ type: KEEP_FONTS, urls });
}

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // After load, so saving files never competes with showing the app.
  window.addEventListener('load', () => {
    // Refused (private browsing, blocked storage): the app works, online only.
    register().catch(() => {});
  });
}
