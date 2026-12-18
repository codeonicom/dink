# Architecture

How Dink is put together, and the decisions that are easy to undo by accident.

## What it is

A browser-based pickleball scorekeeper. One flow: Home → New match → live court → Match complete → History, plus Settings and an in-app "How to play". There is no backend; everything is stored in the browser. The one thing that leaves it is a pair of anonymous totals, visits and finished matches, which the live copy reports to codeoni.com (`src/Utils/report.ts`).

It began as a single HTML file (kept at `Source/legacy/index.html`), was ported to a React app, and was then redesigned into the current Dink app.

## Tech stack

- **Language:** TypeScript 5.9, React 19
- **Build:** Vite 7
- **Styling:** inline styles fed by theme tokens (CSS variables), plus `dink.css`. Tailwind v4 (through `@tailwindcss/vite`) is present only for its base reset; no component uses Tailwind classes
- **State:** Zustand 5. `useMatchStore` (live match and snapshot undo), `useSettingsStore` (saved theme, accent and defaults), `useHistoryStore` (saved match history and player list)
- **Routing:** react-router 7
- **Data:** none yet. The app keeps everything in the browser. A data-fetching library will be added when the backend is built (see `docs/designs/supabase-backend.md`)
- **Testing:** Vitest 4, Testing Library, jsdom
- **Lint:** ESLint 9 (flat config) with `simple-import-sort`, `import`, `react-hooks`, `react-refresh` and `typescript-eslint`

## Structure

Everything below is inside `Source/`.

```
src/
  App.tsx                       - routes ("/" is the Dink app, anything else is the 404)
  main.tsx                      - entry, BrowserRouter
  Components/
    Dink/                       - the whole Dink app (token-driven inline styles)
      DinkApp.tsx               - shell: which screen is showing, per-style theming, match lifecycle
      theme.ts                  - tokens: T (backed by CSS variables), palettes, fixed accents,
                                  APP_THEMES, resolveAccent, SPEEDS, fonts
      skins.ts                  - the five court-style token maps and SKIN_ORDER
      dink.css                  - keyframes, pseudo-class rules, the responsive frame
      format.ts                 - display formatters: fmtDate, fmtDur, recName
      Atoms.tsx / UiKit.tsx / Autocomplete.tsx   - shared UI kit and the responsive AppFrame
      anim.tsx                  - FLIP motion, +1 pips, ripple, announce banner, paddle token
      Scoreboard.tsx / Overlays.tsx              - the court board, win and confirm overlays
      Rules.tsx                 - "How to play": RulesScreen and RulesSheet
      Screens/                  - Home, Setup, Play, Complete, History, Settings, MatchRow
  Pages/                        - NotFound
  Stores/                       - useMatchStore, useSettingsStore, useHistoryStore
  Hooks/                        - useDocumentTitle
  Utils/
    scoringEngine.ts            - pure match engine (freshState, award, winnerOf)
    scoringEngine.test.ts       - its unit tests
    courtView.ts                - pure helpers that turn match state into what the court shows
    roster.ts                   - pure helpers for the player list (autocomplete)
    report.ts                   - the anonymous visit and finished-match totals sent from the live copy
  Types/Game.ts                 - match model, record, roster, skin and accent types
legacy/index.html               - the original single-file app, kept for reference
```

## Decisions

- **Scoring is a pure function.** Every score change goes through `src/Utils/scoringEngine.ts`. It uses no `Date`, no `localStorage` and no mutation. `useMatchStore` calls it and stores the result; `courtView.ts` derives what is displayed. The tests sit beside the engine and must stay green.
- **Undo is a stack of snapshots.** `useMatchStore` pushes the previous state before every point. Undo pops it. Do not build inverse operations.
- **Court styles are token maps, not separate components.** One `Scoreboard` renders all five styles by reading a token object from `skins.ts`. To add a style, add an entry to `SKINS` and `SKIN_ORDER`, a `SkinId` in `Types/Game.ts`, and an `APP_THEMES` entry. Do not fork the component.
- **The court style themes the whole app.** `DinkApp` writes the chosen style's `APP_THEMES` tokens to `--app-*` CSS variables, and the resolved accent to `--accent` and `--accent-ink`. The `T` tokens read those variables, so every screen changes at once.
- **Dink components use inline styles fed by tokens.** One component has to render five themes exactly, so styles are objects built from `theme.ts` and `skins.ts`. `dink.css` holds only what inline styles cannot express: keyframes, pseudo-classes and media queries. Do not convert these to per-component CSS files.
- **The frame is responsive.** `AppFrame` and `dink.css`: full screen on a phone; a centred raised card from 768px; a brand rail beside the app from 1024px. The screens themselves are the same at every size.
- **Screens are state, not routes.** `DinkApp` keeps the current screen in state. The router only separates the app from the 404 page.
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
