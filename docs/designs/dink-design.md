# Dink design specification

What Dink looks like and how it moves, and where each value lives in the code. When the look changes, change this file with it.

The values here are copied from `Source/src/Components/Dink/theme.ts`, `skins.ts` and `dink.css`. Those files are the source of truth; this document explains them.

## Principles

1. **The court is the interface.** During a match the court fills the screen. You score by tapping the half that won the rally.
2. **One glance tells you the call.** The serving score is bright, the other is dimmed, a paddle marks the server, and a pill at the net shows the score call.
3. **The court style is the theme.** Choosing a style changes the whole app, not only the board.
4. **Same structure, different skin.** Every style has the same layout. Styles differ only in tokens.
5. **Motion explains.** Animation shows what just happened: who moved, who serves now. It is never decoration only.

## Screens

| Screen | Purpose |
|---|---|
| Home | Start a match, open the rules, reach History and Settings. A quiet line of site links closes the screen (on desktop the rail carries it) |
| Setup | Singles or doubles, player names (with suggestions), play to 11, 15 or 21, win by two |
| Play | The live court. Tap to score, undo, open the rules sheet, leave or restart |
| Complete | The result, with the winner celebrated |
| History | Finished matches |
| Settings | Court style, accent, animation speed, about (with the site links) |
| How to play | The rules of pickleball, as a screen from Home and a sheet during play |

## Site links

One group of three links leads back to the CodeOni site, in this order: "by CodeOni" (the home page), "Playground" (codeoni.com/playground) and "About Dink" (Dink's project page). It sits in the desktop rail, at the end of Home, in the Settings about card and on the 404 page, and nowhere else, so the scoring, setup, result, history and rules screens stay uncluttered on a phone. The links use the style's muted text colour and wrap on narrow screens.

## Court styles

Order as shown in Settings (`SKIN_ORDER`). The id is what is stored; the label is what people see.

| Label | Id | Character | Score type | Accent |
|---|---|---|---|---|
| Court | `court` | Light, sporty, a coloured court | Bricolage Grotesque 800 | Chosen: Court, Clay, Grape, Ocean |
| Neon | `broadcast` | Black with a lime highlight | Bricolage Grotesque 800 | Fixed `#A6FF00` |
| Glass | `glass` | Purple-to-pink gradient, frosted cards | Bricolage Grotesque 800 | Fixed `#FFFFFF` |
| Split | `split` | Deep teal with a yellow highlight | Bricolage Grotesque 800 | Fixed `#FFD43B` |
| Paper | `paper` | Ink on cream, with paper grain | Fraunces 400 | Chosen: Rust, Pine, Navy, Plum |

### App colours per style (`APP_THEMES`)

| Token | Court | Neon | Glass | Split | Paper |
|---|---|---|---|---|---|
| Background | `#E7EFE4` | `#0A0B0E` | gradient `#1A0B3D` → `#3D1170` → `#7C1D6F` → `#B83270` | `#073E3A` | `#F1EADB` |
| Card | `#FFFFFF` | `#15191F` | `rgba(20,9,46,.46)` | `rgba(4,38,36,.5)` | `#FBF6EA` |
| Ink | `#14181A` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#2A2520` |
| Muted | `#5A6065` | white 56% | white 72% | white 64% | `#6B5F4E` |
| Soft | `#F1F5EE` | `#1B212B` | white 10% | white 8% | `#EFE7D5` |
| Frame | `#DBDDD7` | `#000000` | `#160A33` | `#052E2B` | `#E3D9C3` |
| Card blur | none | none | 18px | 14px | none |

`DinkApp` writes these to `--app-bg`, `--app-card`, `--app-ink`, `--app-muted`, `--app-line`, `--app-soft`, `--app-frame`, `--app-celebrate` and `--app-card-blur`.

### Accents

| Court accents | Colour | | Paper accents | Colour |
|---|---|---|---|---|
| Court | `#2E7D52` | | Rust | `#9C4A2A` |
| Clay | `#BE4B2B` | | Pine | `#3E5C3A` |
| Grape | `#6B4FB0` | | Navy | `#2F3E63` |
| Ocean | `#1F6F8B` | | Plum | `#6E3A52` |

Text on a Court accent is white; on a Paper accent it is `#FBF6EA`. The active accent is written to `--accent` and its text colour to `--accent-ink`. Styles with a fixed accent show a note in Settings instead of a picker.

## Type

| Role | Family | Used for |
|---|---|---|
| Display | Bricolage Grotesque (600 to 900) | Headings, scores, buttons |
| Body | Inter Tight (500 to 800) | Text, labels |
| Serif | Fraunces (400, 500) | The Paper style's scores and captions |

Fonts are loaded from Google Fonts in `Source/index.html`. Scores on the court are set at 122 to 140px for singles and 110 to 124px for doubles, depending on the style.

## Layout

| Width | Frame |
|---|---|
| Under 768px | The app fills the screen (`100vw` by `100dvh`) |
| 768px and up | A centred card, up to 440px wide and 880px tall, 30px corners, on the style's frame colour with a soft accent glow |
| 1024px and up | A 340px brand rail joins the card on the left; the app surface is 452px wide. Home's own heading is hidden because the rail carries it |

The rail holds the Dink mark, the line "Keep score, not the arguments.", a short description, and the version line with the site links.

The court itself: two halves with the net between them, each half split into a right and a left service court, with the kitchen nearest the net. The bottom half is the first team.

## Motion

| Effect | What it shows |
|---|---|
| Players and paddle glide to new positions (FLIP) | Who changed sides, who serves now |
| "+1" pip rising from the tapped half | A point was scored |
| Ripple at the tap | The tap registered |
| Score number pop | The score changed |
| Banner at the net | Side-out, or second serve, naming the server |
| Screen slide-in | Moving between screens |

Speed is a setting: Calm 640ms, Default 460ms, Snappy 300ms. With `prefers-reduced-motion`, the score pop, the screen slide-in and the button animations are switched off.

## Adding a court style

1. Add the id to `SkinId` in `Source/src/Types/Game.ts`.
2. Add its token map to `SKINS` and its id to `SKIN_ORDER` in `skins.ts`.
3. Add its `APP_THEMES` entry in `theme.ts`, and either a palette in `ACCENT_PICKERS` or a colour in `FIXED_ACCENTS`.
4. Add a row to the tables above.

Do not add a new scoreboard component for a new style.
