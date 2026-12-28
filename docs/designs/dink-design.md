# Dink design specification

What Dink looks like and how it moves, and where each value lives in the code. When the look changes, change this file with it.

The values here are copied from `Source/src/Components/Dink/theme.ts`, `skins.ts` and `dink.css`. Those files are the source of truth; this document explains them.

## Principles

1. **The court is the interface.** During a match the court fills the screen. You score by tapping the half that won the rally.
2. **One glance tells you the call.** The serving score is bright, the other is dimmed, a paddle marks the server, and a pill at the net shows the score call, with "Game point" above it when the next serving point would win.
3. **The court style is the theme.** Choosing a style changes the whole app, not only the board.
4. **Same structure, different skin.** Every style has the same layout. Styles differ only in tokens.
5. **Motion explains.** Animation shows what just happened: who moved, who serves now. It is never decoration only.

## Screens

| Screen | Purpose |
|---|---|
| Home | Resume the unfinished match (first, with its score and who serves), start a match (which asks first while one is unfinished), open the rules, reach History and Settings. A quiet line of site links closes the screen (on desktop the rail carries it) |
| Setup | Singles or doubles, player names (with suggestions), who serves first, play to 11, 15 or 21, win by two. Start match is pinned to the bottom |
| Play | The live court. Tap a half to score; see [Play screen](#play-screen). The screen stays awake until the game is won, and an unfinished match reopens here |
| Complete | The result, with the winner celebrated, in the style's score type. The last point can be undone from here. A duration over four hours (a match resumed much later) is left out |
| History | Finished matches, one line per side with the winner ticked and bold. Clearing asks first |
| Page not found | Any other address: the Dink mark, a link back to the app and the site links, in the Court style |
| Settings | Court style, accent, animation speed, remembered player names (remove one or all), about (with the site links and the contact address) |
| How to play | The rules of pickleball, as a screen from Home and a sheet during play |

## Site links

One group of three links leads back to the CodeOni site, in this order: "by CodeOni" (the home page), "Playground" (codeoni.com/playground) and "About Dink" (Dink's project page). It sits in the desktop rail, at the end of Home, in the Settings about card and on the 404 page, and nowhere else, so the scoring, setup, result, history and rules screens stay uncluttered on a phone. The links use the style's muted text colour and wrap on narrow screens.

## Icon and share image

The app icon is a yellow pickleball (`#FFB300`, the Court style's paddle colour) with dark holes (`#14432C`) on a Court green tile (`#2B764D`) with corners of 20%. The holes flatten towards the edge so that it reads as a ball. The Apple touch and maskable versions fill the whole square. Inside the app the mark is still the paddle.

The share image (1200x630) shows the icon, the name and the description beside a simplified Court scoreboard. Sources are in `Source/art/`.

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
| Muted | `#5A6065` | white 56% | white 86% | white 64% | `#6B5F4E` |
| Soft | `#F1F5EE` | `#1B212B` | `rgba(20,9,46,.22)` | white 8% | `#EFE7D5` |
| Frame | `#DBDDD7` | `#000000` | `#160A33` | `#052E2B` | `#E3D9C3` |
| Card blur | none | none | 18px | 14px | none |
| Browser bar (`bar`) | `#E7EFE4` | `#0A0B0E` | `#1A0B3D` | `#073E3A` | `#F1EADB` |

`useAppTheme` writes these to `--app-bg`, `--app-card`, `--app-ink`, `--app-muted`, `--app-line`, `--app-soft`, `--app-frame`, `--app-celebrate` and `--app-card-blur`, and the browser bar colour to the `theme-color` meta tag.

Three more tokens in `T` are mixed from these, so each style gets its own:

| Token | Value | Used for |
|---|---|---|
| `T.edge` | ink at 65% | The edge of every control, and a switch's off track: at least 3:1 on every background |
| `T.surface` | the card colour over the dark `celebrate` colour | An opaque card, for menus that cover content and the off switch's knob |
| `T.highlight` | 40% accent, 60% white | The accent on the dark result screen |

Text is at least 4.5:1, over the whole of Glass's gradient too.

### Accents

| Court accents | Colour | | Paper accents | Colour |
|---|---|---|---|---|
| Court | `#2B764D` | | Rust | `#9C4A2A` |
| Clay | `#B44727` | | Pine | `#3E5C3A` |
| Grape | `#6B4FB0` | | Navy | `#2F3E63` |
| Ocean | `#1F6F8B` | | Plum | `#6E3A52` |

Text on a Court accent is white; on a Paper accent it is `#FBF6EA`. The active accent is written to `--accent` and its text colour to `--accent-ink`. Styles with a fixed accent show a note in Settings instead of a picker.

## Play screen

On a short, narrow court (a small phone: at most 560px tall and 420px wide) the score digits sit between the players and the net instead of in the middle of each half, and the side-out banner is compact and centred over the net, where it briefly covers the score call.

| Area | What is there |
|---|---|
| Header | Home and How to play on the left; Edit player names, Settings and New match on the right. New match is quiet (no fill) |
| Court | Each half is one button, "Rally won by <side>". Names are plain text, with an ellipsis when too long. The score call at the net opens who is serving from which court |
| Bottom bar | Undo across the width, 52px tall. When the game is won Undo turns quiet and "See result" joins it. Below: the format, target and win by two, then a one-line hint |

- Names are changed in a dialog opened from the header, never on the court. A field left empty keeps the previous name.
- A second tap on the same half within 400ms is ignored. "See result" ignores input for 600ms after the winning point.
- A banner at the net announces a side-out, a second serve or an undo ("Undone" and the score call). A polite live region says every rally, undo, game point and win in words.
- The win overlay dims the court under an 80% black scrim with light text: the score in the style's score type, then who won.
- Dialogs (leave, new match, player names, the rules sheet) take focus, keep it, close on Escape and give it back (`useModal`). The centred ones are opaque, in the style's card colour.
- On its side (landscape, under 500px tall) the app fills the screen, the header becomes a left column and the bottom bar a right column, and the court keeps the full height.

### Court score colours

The serving score is the brighter one. The other is still readable in sunlight: at least 4.5:1 on the court in every style and accent.

| Style | Court surface | Serving | Not serving |
|---|---|---|---|
| Court | accent with 25% black (65% accent at the net) | white | 40% accent, 60% white |
| Neon | `#1A1F28` | `#A6FF00` | `#8A8F99` |
| Glass | `rgba(10,5,35,.5)` over the gradient | white | `#C9A9D6` |
| Split | `#0A544E` to `#084A45` | `#FFD43B` | `#A9C6C2` |
| Paper | cream | `#2A2520` | `#756956` |

The keyboard focus ring inside a half is white (Court, Glass), lime (Neon), yellow (Split) or ink (Paper).

## Type

| Role | Family | Used for |
|---|---|---|
| Display | Bricolage Grotesque (600 to 900) | Headings, scores, buttons |
| Body | Inter Tight (500 to 800) | Text, labels |
| Serif | Fraunces (400, 500) | The Paper style's scores and captions |

Fonts are loaded from Google Fonts in `Source/index.html`. Scores on the court are set at 122 to 140px for singles and 110 to 124px for doubles, depending on the style, and shrink to fit a short or narrow court.

## Layout

| Width | Frame |
|---|---|
| Under 768px | The app fills the screen (`100vw` by `100dvh`) |
| 768px and up | A centred card, up to 440px wide and 880px tall, 30px corners, on the style's frame colour with a soft accent glow |
| 1024px and up | A 340px brand rail joins the card on the left; the app surface is 452px wide. Home's own heading is hidden because the rail carries it |

The rail holds the Dink mark, the line "Keep score, not the arguments.", a short description, and the version line with the site links.

The court itself: two halves with the net between them, each half split into a right and a left service court, with the kitchen nearest the net. The bottom half is the first team.

## Controls and headings

- Touch targets are at least 44px. Site links are at least 24px, and 44px on touch screens.
- Choices of one (format, serves first, game to, speed, style, accent) are radio groups, moved with the arrow keys. Win by 2 is a switch: the knob and track differ by at least 3:1 both on and off.
- Inputs are 16px, so a phone does not zoom in when one is focused.
- Each screen has one `h1`, section headings and a `main` area.

## Motion

| Effect | What it shows |
|---|---|
| Players and paddle glide to new positions (FLIP) | Who changed sides, who serves now |
| "+1" pip rising from the tapped half | A point was scored |
| Ripple at the tap | The tap registered |
| Score number pop | The score changed |
| Banner at the net | Side-out, or second serve, naming the server |
| Screen slide-in | Moving between screens |

Speed is a setting: Calm 640ms, Default 460ms, Snappy 300ms. It also scales the banner, ripple, "+1" and score pop. The "+1" rises beside the score, not on it.

With `prefers-reduced-motion` nothing moves: players and paddle jump to their places, there is no ripple, "+1", pop or slide, and the banner and dialogs appear at once.

## Adding a court style

1. Add the id to `SkinId` in `Source/src/Types/Game.ts`.
2. Add its token map to `SKINS` and its id to `SKIN_ORDER` in `skins.ts`.
3. Add its `APP_THEMES` entry in `theme.ts`, and either a palette in `ACCENT_PICKERS` or a colour in `FIXED_ACCENTS`.
4. Add a row to the tables above.

Do not add a new scoreboard component for a new style.
