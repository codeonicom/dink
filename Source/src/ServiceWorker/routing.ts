/* routing.ts — how the service worker treats each request, as pure functions. */

/** The hosts of the Google Fonts stylesheet and font files that index.html loads. */
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

export type Strategy =
  /** Left to the browser, as if there were no service worker. */
  | 'bypass'
  /** A navigation: network first, the saved app shell when offline. */
  | 'page'
  /** A build file with a content hash in its name: cache first. */
  | 'asset'
  /** A public file such as an icon: network first, the saved copy when offline. */
  | 'file'
  /** Google Fonts: the saved copy at once, refreshed in the background. */
  | 'font';

export interface Asked {
  method: string;
  url: string;
  mode: string;
}

export interface App {
  origin: string;
  /** The path the app is served under, ending in "/". */
  base: string;
  /** Paths of the public files saved for offline use. */
  files: string[];
}

export function strategyFor({ method, url, mode }: Asked, app: App): Strategy {
  if (method !== 'GET') return 'bypass';
  const { origin, hostname, pathname } = new URL(url);
  if (origin !== app.origin) return FONT_HOSTS.includes(hostname) ? 'font' : 'bypass';
  // The original single-file version is not part of the app.
  if (pathname === `${app.base}legacy` || pathname.startsWith(`${app.base}legacy/`)) {
    return 'bypass';
  }
  if (mode === 'navigate') return 'page';
  if (pathname.startsWith(`${app.base}assets/`)) return 'asset';

  return app.files.includes(pathname) ? 'file' : 'bypass';
}

/** Whether a reply may be saved. The host answers a missing file with the app's
 * HTML and status 200, which must never be saved in place of a script or image. */
export function isCacheable(response: Response, strategy: Strategy): boolean {
  if (!response.ok) return false;
  const html = response.headers.get('content-type')?.includes('text/html') ?? false;
  if (strategy === 'page') return html;

  return strategy === 'font' || !html;
}

/** Whether a page's HTML belongs to the build whose entry files these are. The
 * HTML of another deployment names files this worker has not saved. */
export function isBuildShell(html: string, entryPaths: string[]): boolean {
  return entryPaths.every((path) => html.includes(`"${path}"`));
}

/** The network's reply, unless it fails or takes longer than `ms` and there is a
 * saved copy. With no saved copy, the network is waited for however long it takes. */
export async function preferNetwork<T>(
  network: Promise<T>,
  saved: () => Promise<T | undefined>,
  ms: number
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooSlow = new Promise<'slow'>((resolve) => {
    timer = setTimeout(resolve, ms, 'slow');
  });
  try {
    const first = await Promise.race([network, tooSlow]);
    if (first !== 'slow') return first as T;
  } catch (error) {
    const copy = await saved();
    if (copy !== undefined) return copy;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  return (await saved()) ?? network;
}
