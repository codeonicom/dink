# Architecture

How Dink is put together, and the decisions that are easy to undo by accident.

## What it is

A browser-based pickleball scorekeeper. One flow: Home → New match → live court → Match complete → History, plus Settings and an in-app "How to play". There is no backend; everything is stored in the browser. The one thing that leaves it is a pair of anonymous totals, visits and finished matches, which the live copy reports to codeoni.com (`src/Utils/report.ts`).

It began as a single HTML file (kept at `Source/legacy/index.html`), was ported to a React app, and was then redesigned into the current Dink app.

## Tech stack

- **Language:** TypeScript 5.9, React 19
- **Build:** Vite 7
- **Styling:** inline styles fed by theme tokens (CSS variables), plus `dink.css`. Tailwind v4 (through `@tailwindcss/vite`) is present only for its base reset; no component uses Tailwind classes
- **State:** Zustand 5, all three stores saved in localStorage. `useMatchStore` (live match, snapshot undo, result), `useSettingsStore` (theme, accent and defaults), `useHistoryStore` (match history and player list)
- **Routing:** react-router 7
- **Data:** none yet. The app keeps everything in the browser. A data-fetching library will be added when the backend is built (see `docs/designs/supabase-backend.md`)
- **Testing:** Vitest 4, Testing Library, jsdom
- **Lint:** ESLint 9 (flat config) with `simple-import-sort`, `import`, `react-hooks`, `react-refresh` and `typescript-eslint`

## Structure

Everything below is inside `Source/`.

```
src/
  App.tsx                       - routes ("/" is the Dink app, anything else is the 404)
  main.tsx                      - entry, BrowserRouter, service worker registration
  Components/
    Dink/                       - the whole Dink app (token-driven inline styles)
      DinkApp.tsx               - shell: which screen is showing, match lifecycle
      theme.ts                  - tokens: T (backed by CSS variables), palettes, fixed accents,
                                  APP_THEMES, resolveAccent, SPEEDS, fonts
      skins.ts                  - the five court-style token maps and SKIN_ORDER
      dink.css                  - keyframes, pseudo-class rules, the responsive frame
      format.ts                 - display formatters: fmtDate, fmtDur, recName
      Atoms.tsx / UiKit.tsx / Autocomplete.tsx   - shared UI kit
      Icons.tsx / Frame.tsx     - icons; the responsive AppFrame and the site links
      ConfirmPrompt.tsx / radioKeys.ts - confirmation dialog; arrow keys for radio groups
      anim.tsx                  - FLIP motion, +1 pips, ripple, announce banner, paddle token
      Scoreboard.tsx / Overlays.tsx              - the play screen; win overlay and dialog shell
      Board/                    - pieces of the play screen: header, court, players, bottom bar, dialogs
      Rules.tsx                 - "How to play": RulesScreen and RulesSheet (text in rulesContent.tsx,
                                  diagram in ServeDiagram.tsx)
      Screens/                  - Home, Setup, Play, Complete, History, Settings, and the parts
                                  they use: MatchRow, ResumeCard, RememberedPlayers, ThemePickers
  Pages/                        - NotFound
  Stores/                       - useMatchStore, useSettingsStore, useHistoryStore
    matchSnapshot.ts            - what of the live match is saved, and the check on loading it
    safeStorage.ts              - the localStorage all three stores use, which never throws
  Hooks/                        - useScreenHistory (back button), useWakeLock, useAppTheme,
                                  useDocumentTitle, useModal (dialog focus and Escape)
  Utils/
    scoringEngine.ts            - pure match engine (freshState, award, winnerOf)
    scoringEngine.test.ts       - its unit tests
    scoringRules.test.ts        - whole games scripted from the official serving rules
    courtView.ts                - pure helpers that turn match state into what the court shows
    wording.ts                  - "You serve", "Sam serves", "Sam & Theo serve"
    graphemes.ts                - cutting names and taking initials without splitting an emoji
    roster.ts                   - pure helpers for the player list (autocomplete)
    report.ts                   - the anonymous visit and finished-match totals sent from the live copy
  ServiceWorker/
    sw.ts                       - the service worker: saves the app for offline use (built to /sw.js)
    routing.ts                  - pure rules for how each request is treated, with tests
    register.ts                 - starts the worker in production builds
    messages.ts                 - the type of the message the app sends the worker
  Types/Game.ts                 - match model, record, roster, skin and accent types
public/                         - icons, web manifest, share image, robots.txt and sitemap.xml, served as they are
art/                            - sources of the icons and the share image
vite.serviceWorker.ts           - build step that writes the file list into sw.js
legacy/index.html               - the original single-file app, kept for reference
```

## Decisions

- **Scoring is a pure function.** Every score change goes through `src/Utils/scoringEngine.ts`. It uses no `Date`, no `localStorage` and no mutation. `useMatchStore` calls it and stores the result; `courtView.ts` derives what is displayed. The tests sit beside the engine and must stay green.
- **Undo is a stack of snapshots.** `useMatchStore` pushes the previous state before every rally, keeping the last `UNDO_LIMIT`. Undo pops it. Do not build inverse operations. A rename is not a rally: `setName` rewrites the names in the whole stack.
- **A side-out serves from the right court.** Partners swap only when their own team scores, so the player standing on the right is already the correct server 1. Do not derive the server from the score.
- **The live match survives a reload.** `useMatchStore` is saved, and an unfinished match reopens on the court. Saved data that does not pass `restoreSnapshot` is discarded.
- **Storage may refuse.** All three stores persist through `safeStorage`, which swallows write errors (storage full or blocked). The app carries on from memory; what was not written is lost on reload.
- **Progress comes from the match, not the undo stack.** `selectHasProgress` is true once a rally has been played (`state.event` is set), even if the stack is used up or lost. An unfinished match without progress is dropped on arriving Home, by any route.
- **A won match is saved at once.** The store adds it to history on the winning point and removes it if that point is undone. Screens never save results themselves.
- **Undoing a win restores history exactly.** `useHistoryStore` holds one match more than the `HISTORY_LIMIT` that is shown, and records what the newest match added to the player list, so removing it takes both back.
- **Court styles are token maps, not separate components.** One `Scoreboard` renders all five styles by reading a token object from `skins.ts`. To add a style, add an entry to `SKINS` and `SKIN_ORDER`, a `SkinId` in `Types/Game.ts`, and an `APP_THEMES` entry. Do not fork the component.
- **The court style themes the whole app.** `useAppTheme` writes the chosen style's `APP_THEMES` tokens to `--app-*` CSS variables, the resolved accent to `--accent` and `--accent-ink`, and the style's `bar` colour to the `theme-color` meta tag. The `T` tokens read those variables, so every screen changes at once.
- **Dink components use inline styles fed by tokens.** One component has to render five themes exactly, so styles are objects built from `theme.ts` and `skins.ts`. `dink.css` holds only what inline styles cannot express: keyframes, pseudo-classes and media queries. Do not convert these to per-component CSS files.
- **The frame is responsive.** `AppFrame` and `dink.css`: full screen on a phone; a centred raised card from 768px; a brand rail beside the app from 1024px. The screens themselves are the same at every size.
- **Screens are state, not routes.** `useScreenHistory` keeps the current screen in state and mirrors it in browser history, so the back button moves between screens without changing the address. During a match, `useBackGuard` lets the court ask before leaving. After a reload the app stays on the screen it was on (an unfinished match opens on the court, or on Settings if that was open over it), and the history is unwound if it ends up Home. The router only separates the app from the 404 page.
- **Offline never outranks a new deployment.** The service worker asks the network first for every page and uses the saved copy only when that fails. Build files have a content hash in their name and are served from the cache. A page that takes more than 3 seconds gives way to the saved one; the late reply still refreshes it. The saved page must name this build's own entry files, so another deployment's page is never saved beside the wrong files, during a rollout or after a dropped signal. Each build has its own cache, named after its files, `index.html` and the public files, and filled when the worker installs; older ones are deleted when it takes over. A missing build file comes back from the host as the app's HTML with status 200, so HTML is never saved for anything but the page. `/legacy/` and other sites are left alone, except Google Fonts.
- **`sw.js` is one file.** It cannot import, and the app and worker are built in the same pass, so they must not share any code at run time; the build fails if they do. No `_headers` file is needed: Cloudflare serves static files with `max-age=0, must-revalidate`.
- **The rules guide is part of the app.** `Rules.tsx` exports a full screen (from Home) and a sheet (from the `?` during a match). Both follow the theme.
- **Folders are PascalCase.** `Components/`, `Stores/`, `Utils/` and so on.

## Conventions

- Imports are sorted by `eslint-plugin-simple-import-sort`. Run `npm run lint:fix` rather than ordering them by hand.
- A component outside `Components/Dink/` that needs CSS keeps it beside itself (`Foo.tsx` and `Foo.css`).
- Tailwind v4 is configured in CSS (`src/index.css`), where it only sets the page font. There is no `tailwind.config.js`; do not add one. Style components with token-fed inline styles and `dink.css`, not Tailwind classes.
- Tests run in jsdom. Anything that measures layout has to be mocked or skipped.
- `legacy/index.html` is a snapshot. Do not edit it.

## Pickleball terms used in the code

- **Side-out:** the serving team loses the rally and the serve passes to the other team. In doubles this happens after both partners have served.
- **Server number (1 or 2):** in doubles, which of the two partners is serving. The game starts at server 2 for the first team, so they get only one serve: the "0-0-2" start.
- **Play to:** the target score, usually 11, sometimes 15 or 21.
- **Score call:** serving team's score, receiving team's score, server number.
