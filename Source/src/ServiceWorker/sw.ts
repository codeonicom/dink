/* sw.ts — the service worker: opens the app with no signal. It is built to
 * /sw.js, and the build writes in the names of the files to save (see
 * vite.serviceWorker.ts). Pages are asked from the network first, so a new
 * deployment is picked up by the next load that is online. The saved page is only
 * ever one of this worker's own build, so it never names a file that is missing. */

import type { KeepFonts } from './messages';
import { isBuildShell, isCacheable, preferNetwork, type Strategy, strategyFor } from './routing';

declare const self: ServiceWorkerGlobalScope;

const BASE = import.meta.env.BASE_URL;
const CACHE_PREFIX = 'dink-';
const SHELL_CACHE = `${CACHE_PREFIX}app-__BUILD_VERSION__`;
/** Kept across deployments: font files do not change with the app. */
const FONT_CACHE = `${CACHE_PREFIX}fonts-v1`;
const PUBLIC_FILES = [
  'manifest.webmanifest',
  'icon.svg',
  'favicon-32.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
].map((name) => BASE + name);
const BUILD_FILES = '__BUILD_FILES__'.split(',').map((name) => BASE + name);
const ENTRY_FILES = '__ENTRY_FILES__'.split(',').map((name) => BASE + name);
/** How long a page may take before the saved one is shown. */
const PAGE_TIMEOUT_MS = 3000;
const APP = { origin: self.location.origin, base: BASE, files: PUBLIC_FILES };
const KEEP_FONTS: KeepFonts = 'keep-fonts';

/** Whether a reply is this build's page, and so may be saved as the app shell. */
async function isShell(response: Response): Promise<boolean> {
  return isCacheable(response, 'page') && isBuildShell(await response.clone().text(), ENTRY_FILES);
}

/** Every save must succeed, or this version is not installed and the old one stays. */
async function precache(): Promise<void> {
  const cache = await caches.open(SHELL_CACHE);
  const wanted: [string, Strategy][] = [
    [BASE, 'page'],
    ...BUILD_FILES.map((path): [string, Strategy] => [path, 'asset']),
    ...PUBLIC_FILES.map((path): [string, Strategy] => [path, 'file']),
  ];
  await Promise.all(
    wanted.map(async ([path, strategy]) => {
      const response = await fetch(path, { cache: 'reload' });
      // During a rollout the host can still answer with another deployment's page.
      const fits = strategy === 'page' ? await isShell(response) : isCacheable(response, strategy);
      if (!fits) throw new Error(`Could not save ${path}`);
      await cache.put(path, response);
    })
  );
}

async function dropOldCaches(): Promise<void> {
  const names = await caches.keys();
  const old = names.filter(
    (name) => name.startsWith(CACHE_PREFIX) && name !== SHELL_CACHE && name !== FONT_CACHE
  );
  await Promise.all(old.map((name) => caches.delete(name)));
}

async function saved(cacheName: string, key: Request | string): Promise<Response | undefined> {
  const cache = await caches.open(cacheName);

  // The same file is saved and asked for with different request headers.
  return cache.match(key, { ignoreVary: true });
}

async function save(cacheName: string, key: Request | string, response: Response): Promise<void> {
  const copy = response.clone();
  const cache = await caches.open(cacheName);
  // A full storage must not break the request being answered.
  await cache.put(key, copy).catch(() => {});
}

/** A public file: the network first, the saved copy when offline. */
async function freshFile(request: Request, path: string): Promise<Response> {
  try {
    const response = await fetch(request);
    if (isCacheable(response, 'file')) await save(SHELL_CACHE, path, response);

    return response;
  } catch {
    return (await saved(SHELL_CACHE, path)) ?? Response.error();
  }
}

async function keepShell(response: Response): Promise<void> {
  if (await isShell(response)) await save(SHELL_CACHE, BASE, response);
}

/** A navigation: the network first, the saved shell when it fails or is too slow. */
function openPage(event: FetchEvent): Promise<Response> {
  const network = fetch(event.request);
  // Only the app's own address refreshes the shell, even when the reply is late.
  if (new URL(event.request.url).pathname === BASE) {
    event.waitUntil(network.then((response) => keepShell(response.clone())).catch(() => {}));
  }

  return preferNetwork(network, () => saved(SHELL_CACHE, BASE), PAGE_TIMEOUT_MS).catch(() =>
    Response.error()
  );
}

async function cacheFirst(request: Request): Promise<Response> {
  const hit = await saved(SHELL_CACHE, request);
  if (hit) return hit;
  const response = await fetch(request);
  if (isCacheable(response, 'asset')) await save(SHELL_CACHE, request, response);

  return response;
}

async function fetchFont(request: Request): Promise<Response> {
  const response = await fetch(request);
  if (isCacheable(response, 'font')) await save(FONT_CACHE, request, response);

  return response;
}

async function staleWhileRevalidate(event: FetchEvent): Promise<Response> {
  const hit = await saved(FONT_CACHE, event.request);
  const fresh = fetchFont(event.request);
  if (!hit) return fresh;
  event.waitUntil(fresh.catch(() => {}));

  return hit;
}

function answer(event: FetchEvent, strategy: Strategy): Promise<Response> {
  const { request } = event;
  if (strategy === 'asset') return cacheFirst(request);
  if (strategy === 'font') return staleWhileRevalidate(event);
  if (strategy === 'file') return freshFile(request, new URL(request.url).pathname);

  return openPage(event);
}

/** Fonts loaded before this worker was in charge, saved so the first visit is enough. */
async function keepFonts(urls: string[]): Promise<void> {
  const fonts = urls.filter(
    (url) => strategyFor({ method: 'GET', url, mode: 'cors' }, APP) === 'font'
  );
  await Promise.all(
    fonts.map(async (url) => {
      if (!(await saved(FONT_CACHE, url))) await fetchFont(new Request(url, { mode: 'cors' }));
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(dropOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const strategy = strategyFor(event.request, APP);
  if (strategy !== 'bypass') event.respondWith(answer(event, strategy));
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== KEEP_FONTS) return;
  event.waitUntil(keepFonts(event.data.urls).catch(() => {}));
});
