/* Builds src/ServiceWorker/sw.ts to /sw.js and writes into it the names of the
 * build's files. Its cache is named after what those files hold, so any change to
 * the app, index.html or a public file gives a new worker and a new cache. */

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import type { Plugin, Rollup } from 'vite';

export const SERVICE_WORKER_ENTRY = 'src/ServiceWorker/sw.ts';
export const SERVICE_WORKER_NAME = 'sw';

/** The files index.html names: the app's entry script, its imports and styles. */
function entryFiles(bundle: Rollup.OutputBundle): string[] {
  const entry = Object.values(bundle).find(
    (file): file is Rollup.OutputChunk =>
      file.type === 'chunk' && file.isEntry && file.name !== SERVICE_WORKER_NAME
  );
  if (!entry) return [];

  return [entry.fileName, ...entry.imports, ...(entry.viteMetadata?.importedCss ?? [])];
}

/** Every public file's name and contents, in a fixed order. */
function publicContents(dir: string): (string | Buffer)[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map((name) => name.replaceAll('\\', '/'))
    .sort()
    .filter((name) => statSync(join(dir, name)).isFile())
    .flatMap((name) => [name, readFileSync(join(dir, name))]);
}

function hashOf(parts: (string | Buffer | Uint8Array)[]): string {
  const hash = createHash('sha256');
  parts.forEach((part) => hash.update(part));

  return hash.digest('hex').slice(0, 12);
}

export function serviceWorker(): Plugin {
  let publicDir = '';

  return {
    name: 'dink-service-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_, bundle) {
      const worker = bundle[`${SERVICE_WORKER_NAME}.js`];
      // A classic worker cannot import, so it must be built as one file.
      if (worker?.type !== 'chunk' || worker.imports.length) {
        this.error('sw.js must be a single file');
      }
      const page = bundle['index.html'];
      const entries = entryFiles(bundle);
      if (page?.type !== 'asset' || !entries.length) {
        this.error('sw.js needs index.html and the files it names');
      }
      const files = Object.keys(bundle)
        .filter((name) => name.startsWith('assets/'))
        .sort()
        .join(',');
      const version = hashOf([files, worker.code, page.source, ...publicContents(publicDir)]);
      worker.code = worker.code
        .replace('__BUILD_FILES__', files)
        .replace('__ENTRY_FILES__', entries.join(','))
        .replace('__BUILD_VERSION__', version);
    },
  };
}
