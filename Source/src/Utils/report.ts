/* report.ts — anonymous totals shown on codeoni.com/projects/dink: how many
 * times Dink was opened and how many matches were finished.
 *
 * Sends the name of the total and nothing else: no names, scores or ids. Only
 * the live site reports, so local runs and other people's copies stay silent. */

const COUNTS_URL = 'https://codeoni.com/api/counts';
const LIVE_HOST = 'dink.codeoni.com';

export type Reported = 'visits' | 'games';

export function report(what: Reported, host: string = window.location.hostname): void {
    if (host !== LIVE_HOST) return;

    // "no-cors": the reply is not needed, and a failure must never disturb the app.
    fetch(COUNTS_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        body: JSON.stringify({ name: 'tool:dink:' + what }),
    }).catch(() => {});
}
