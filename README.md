# Dink

A pickleball scorekeeper for your phone. Tap the court to score; Dink keeps track of who is serving, from which side, and when the game is won.

Live at [dink.codeoni.com](https://dink.codeoni.com). The story behind it is at [codeoni.com/projects/dink](https://codeoni.com/projects/dink).

## What it does

- Scores singles and doubles, to 11, 15 or 21, with or without win-by-two.
- Follows the serving rules: side-outs, the second server in doubles, the 0-0-2 start, and which side each player stands on.
- Undoes any point.
- Keeps the screen awake during a match, and brings an unfinished match back after a reload.
- Keeps a history of finished matches and remembers player names, in the browser. Names can be removed in Settings. There is no account.
- Comes in five court styles (Court, Neon, Glass, Split, Paper). Each one re-skins the whole app.
- Explains the rules of pickleball in a "How to play" guide.
- Fills the screen on a phone, and becomes a card with a side rail on a wider screen.
- Can be added to the home screen, and opens with no signal after one visit.

## What is here

| Path | What it is |
|---|---|
| `Source/` | The app: React 19, TypeScript, Vite, Zustand. Tailwind v4 is there only for its base reset; styling is inline styles and `dink.css` |
| `Source/src/Utils/scoringEngine.ts` | The rules of scoring, as a pure function with tests beside it |
| `Source/src/Components/Dink/` | Every screen, the scoreboard, the court styles and the theme |
| `Source/src/ServiceWorker/` | The service worker that lets Dink open offline, built to `/sw.js` by `Source/vite.serviceWorker.ts` |
| `Source/public/` | Files served as they are: icons, web manifest, share image, and `robots.txt` and `sitemap.xml` for search engines |
| `Source/art/` | The sources of the icons and the share image |
| `Source/legacy/index.html` | The original single-file version, kept for reference |
| `docs/architecture.md` | How the code is organised, and the decisions behind it |
| `docs/designs/dink-design.md` | The design specification: styles, colours, type, layout, motion |
| `docs/designs/supabase-backend.md` | Design for an optional backend with accounts. Not built yet |
| `docs/plans/supabase-backend.md` | The step-by-step plan for that backend |
| `wrangler.jsonc` | Cloudflare Workers configuration |

## What it sends

Your matches, names and scores never leave your browser.

The copy at dink.codeoni.com adds one to two public totals on codeoni.com: one when the app is opened and one when a match is finished. Each request carries the name of the total and nothing else. A copy running anywhere else sends nothing. The code is in `Source/src/Utils/report.ts`.

## Run it locally

Dink is developed and checked on Windows, macOS and Linux. You need Node.js 22.19 or newer (`.node-version` pins the major version for tools that read it).

```
cd Source
npm install
npm run dev
```

Then open the address Vite prints.

## Check your changes

From `Source/`, run every check CI runs, in the same order, stopping at the first failure:

```
npm run check
```

Or run them one at a time:

```
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```

Set `VITE_BASE_PATH` when building if the app is served from a sub-path instead of the site root (it defaults to `/`).

## Icons and share image

The PNGs in `Source/public/` are screenshots, at the size in their names (32, 180, 192, 512 and 1200x630 for the share image), taken with a headless Chromium browser (`--headless --screenshot --window-size`) of `public/icon.svg`, `art/icon-full.svg` (Apple touch icon), `art/icon-maskable.svg` and `art/share.html`. Show an SVG in a page at the exact size, because browsers enforce a minimum window width.

## Deploy

Dink runs on Cloudflare Workers as static files. From the repository root, not `Source/`, because the deploy reinstalls `Source/node_modules`:

```
npx wrangler deploy
```

This runs a clean install and build first, then publishes `Source/dist`. To host your own copy, change `name` and `routes` in `wrangler.jsonc` first.

## Questions or problems

Write to [pasan@dev.codeoni.com](mailto:pasan@dev.codeoni.com).

## License

[MIT](LICENSE). Use it, change it, host your own.
