# Runtime Spec — Electron

This is the first runtime FreeKards is built on (D-004). Everything specific to Electron or the web
stack belongs here. Everything else belongs in the core spec. See `../05-portability.md`.

Status key: **[Confirmed]** / **[Proposed]**, as in `01-requirements.md`.

## Stack (D-017)
All versions are pinned exactly in `package.json` (no `^` or `~` ranges). `package-lock.json` is committed.

| Tool | Version | License | Role |
|------|---------|---------|------|
| Electron | 45.7.0 | MIT | App runtime (bundles Chromium). Installed as a dev dependency, as electron-builder requires; it is the shipped runtime. |
| TypeScript | 7.0.2 | Apache-2.0 | Language; strict mode. |
| Vite | 8.4.2 | MIT | Renderer bundler and dev server. |
| Vitest | 5.1.2 | MIT | Unit tests for the logic layer. |
| electron-builder | 26.18.0 | MIT | Installers. |
| @cyclonedx/cyclonedx-npm | 7.0.1 | Apache-2.0 | SBOM generation. |
| @types/node | 26.6.12 | MIT | Types for the main and preload processes, and for tests (which run in Node). |
| opentype.js | 2.0.1 | MIT | Dev tool only: the card generator converts index lettering to outlines with it (D-060). No dependencies of its own. |

- **[Confirmed]** Electron bundles its own Chromium, so rendering and audio behave the same on every OS.
- **[Confirmed]** TypeScript throughout, strict mode plus `noUncheckedIndexedAccess`.
- **[Proposed]** Rendering: HTML/CSS with the Web Animations API for card motion, and no heavy UI
  framework at first. Revisit (for example PixiJS) if animation performance on the tablet is poor.
- **[Proposed]** Audio: Web Audio API, with separate gain nodes for music, sound effects, and voice.
- There are no production npm dependencies so far. All app code is bundled by Vite or compiled by tsc.

## Developer toolchain (D-011)
- **[Confirmed]** Node.js **26 LTS**, managed by nvm. The repo root `.nvmrc` names an exact version
  (now `26.15.0`, D-145), so CI and the dev machine run the same Node and npm; run `nvm use` in the
  repo before any npm command. Moving to a newer Node is a commit of its own: change `.nvmrc`, run
  `nvm install`, then the commit gate, which regenerates the SBOMs with the new npm version. (Node 22 also exists on the dev machine and is left alone.)
- **[Confirmed]** GitHub CLI `gh`, installed as a single binary in `~/.local/bin` (no sudo), after
  checking its SHA-256 against the release checksums file.
- Dev machine: Linux Mint 22.3, x86_64.
- **[Confirmed]** (D-021) npm 11 install-script gating is on. `package.json` has
  `"allowScripts": { "electron-winstaller": false }`. That package (Squirrel.Windows support, pulled
  in by electron-builder) is unused, since we build NSIS installers. Electron itself has no install
  script: its binary downloads on first launch (`node_modules/electron/index.js`).

## Source tree (D-018)
```
.nvmrc                      Exact Node version (26.15.0, D-145)
package.json                Scripts, pinned dev dependencies, allowScripts
electron-builder.yml        Installer configuration
vite.config.ts              Renderer build (root src/renderer → dist/renderer)
vitest.config.ts            Tests: tests/**/*.test.ts, Node environment, 60 s per test (D-084)
tsconfig.base.json          Shared strict compiler options
tsconfig.logic.json         Logic layer only, lib ES2023, no DOM, no Node types (enforces engine neutrality)
tsconfig.renderer.json      Renderer + logic, adds the DOM lib and vite/client types (import.meta.glob)
tsconfig.electron.json      Main + preload (*.cts) → dist-electron/*.cjs (CommonJS, NodeNext)
tsconfig.test.json          Tests + logic + spec/content JSON (resolveJsonModule), Node types (tests may read files;
                            tsconfig.logic.json still keeps Node out of the logic layer)
src/logic/                  ENGINE-NEUTRAL game logic (spec 05, 10). No DOM/Node/Electron imports.
  core/cards.ts             Card ids, deck, sorting
  core/hand-order.ts        The player's own hand order (spec 16 §2.1, D-142): new cards' places, moving a card, nearest slot
  core/rng.ts               Mulberry32 generator + Fisher–Yates shuffle
  core/skill.ts             Difficulty model (spec 08)
  core/seats.ts             Seats, clockwise order, nextSeat (spec 10 §2); shared by Hearts and Spades
  hearts/types.ts           State, actions, events
  hearts/engine.ts          Rules engine (spec 06 §1–4)
  hearts/ai.ts              Computer player (spec 06 §5)
  spades/types.ts           Spades state, actions, events (spec 17)
  spades/engine.ts          Rules engine and scoring (spec 17 §1–6)
  spades/ai.ts              Computer player: bid estimate, Nil, card scoring (spec 17 §7)
  rummy/melds.ts            Sets, runs, lay-offs, best arrangement, Gin defender's lay-offs (spec 18 §1)
  gin/                      Gin Rummy types, engine, computer player (spec 18 §2)
  rummy500/                 Rummy 500 types, engine, computer player (spec 18 §3)
  poker/                    Hand ranking, pots, fixed-limit betting, draw strategy, Five-Card Draw engine and
                            computer player (spec 19)
  casino/                   The regulars' KardCoins: background rounds and credits (economy.ts); chips at a table,
                            shared by poker and blackjack (table-bank.ts), with each game's stats and cash-out
                            (poker-bank.ts, blackjack-bank.ts) (spec 15 §6)
  solitaire/                Klondike, FreeCell, Spider, Pyramid, Golf (spec 20): types, engine (deal, rules, apply,
                            legal moves), hints (move scores, Hint, stuck, Finish, tap target), coins, autoplay
  blackjack/                Blackjack rules and stakes, engine (shoe, insurance and the peek, hit / stand / double /
                            split / surrender, the dealer, settling), basic strategy, computer players (spec 23)
  kings/                    Kings Corners types, engine (deal, moves, the two rule options, scoring), computer player (spec 21)
  dialogue/                 Character types, dialogue director, event→trigger mappings for every game (spec 08, D-036, D-074, D-080,
                            D-106 solitaire commentator, D-116 Kings Corners, D-124 Blackjack)
  layout/table.ts           Viewport fitting, table positions, timing, Card response / Game speed tables (spec 11, 12, 16)
  layout/rummy-table.ts     2-player table: stock, discard pile (stacked or spread), meld rows, grouped hand (spec 18 §4.2)
  layout/poker-table.ts     Poker table: stacks, bets, pot, dealer button, shown hands, chip stacks (spec 19 §4.2–4.3)
  layout/solitaire-table.ts Solitaire table: pile anchors per game, column fans that shrink above the bar, card spots (spec 20 §8.2)
  layout/blackjack-table.ts Blackjack table: dealer, shoe, felt printing, five spots, hand fans and badges, stacks, meter (spec 23 §4.2)
  layout/kings-table.ts     Kings Corners table: the cross of piles, centered fans, stock, drop targets, seats by player count (spec 21 §7.2)
  settings/                 Per-player settings: types, defaults, repair (spec 16)
  rules/rules-text.ts       Parses the rules Markdown subset into plain blocks (spec 12 §10)
  index.ts                  Public entry point
src/main/main.cts           Electron main process
src/main/preload.cts        Preload bridge (window.freekards)
src/renderer/               Presentation (DOM + CSS):
  main.ts                   The main menu's actions, the player screens, and routing demo hashes to each game (#setup, #settings, #about[&licenses], #hearts&seed=N&autoplay&speed=N,
                            #spades-setup, #spades&seed=N&autoplay&speed=N[&target=500], #gin-setup, #rummy500-setup,
                            #gin&seed=N&autoplay&speed=N, #rummy500&seed=N&autoplay&speed=N, #poker-setup,
                            #poker&seed=N&autoplay&speed=N[&stakes=medium|high], #solitaire-setup,
                            #solitaire&game=<klondike|freecell|spider|pyramid|golf>&option=N&seed=N[&autoplay&speed=N][&highlight],
                            #kings-setup, #kings&seed=N[&autoplay&speed=N][&players=2|3|4][&draw=start][&must][&target=50|one],
                            #blackjack-setup, #blackjack&seed=N[&autoplay&speed=N][&stakes=…][&regulars=0-4][&decks=1|2|6][&h17][&surrender],
                            #stats&regulars; &felt=<id> with any)
  app.ts                    Shared by every game's screens: the stage, the one table on it, back to the menu,
                            demo options from the hash, the guest profile
  main-menu.ts              The main menu (spec 12 §1)
  games/<game>.ts           One per game (hearts, spades, rummy for Gin and Rummy 500, kings, poker, solitaire,
                            blackjack): its setup screen, starting a table (with the KardCoins bank for the betting
                            games), recording the result, and its demo-hash route; games/common.ts has the shared
                            setup helpers (portrait badge, Rules button, stakes names)
  stage.ts                  Stage scaled to the window (spec 11 §2), DOM helpers, tap handling, choice rows
  content.ts                Loads spec/content characters and assets/themes images via import.meta.glob
  portrait.ts               A character's face in its round frame: portrait art (D-110), or the placeholder circle;
                            FaceAnimator swaps the face for reactions, thinking, and blinks (spec 08 §Faces, D-112)
  settings.ts               Device-wide preferences in localStorage (sound levels, music choice)
  profiles.ts               Profile store over the preload bridge (localStorage fallback) (spec 15, D-051)
  profile-screens.ts        Welcome / Add player, Who's playing?, My stats, coin and player badges
  credits.ts                About & Credits screen (spec 09 §5, D-066): bundles package.json version,
                            sbom/assets.json, sbom/code.cdx.json, LICENSE, assets/licenses/*.txt and
                            assets/fonts/*/OFL.txt through import.meta.glob (JSON named imports, ?raw text)
  audio.ts                  Web Audio engine: channels, cues, playlist (spec 13)
  sound-settings.ts         Sound panel (sliders, Mute all)
  settings-panel.ts         Per-player Settings panel (spec 16)
  rules-panel.ts            Rules panel (spec 12 §10, D-082): bundles spec/content/rules/*.md (?raw), contents list + scrolling text
  table/card-sprite.ts      One element per card, moved with the Web Animations API
  table/hand-arranger.ts    HandArranger (D-142): the custom order, the card being dragged along the hand and its slot,
                            the Sort button; used by the trick, rummy, Kings, and poker tables
  table/table-base.ts       What every table shares (D-081): portraits, bubbles, score panel, menu button, toasts,
                            pacing and pause, idle comments, dialogs, game-over dialog with coin award, pause menu
  table/trick-table.ts      Trick-taking table (D-072), extends TableBase: sprites, dealing, pointer gestures
                            (tap, press, drag; spec 16 §3), trick play and collection
  table/rummy-table.ts      2-player rummy table (spec 18 §4), extends TableBase: every card's sprite laid out from the
                            state after each action, grouped hand with Arrange, action bar, tap and drag-to-discard
  table/gin-table.ts        Gin Rummy table: upcard, draw, discard / knock, reveal with lay-offs, results, game over
  table/rummy500-table.ts   Rummy 500 table: spread pile with deep pick-up, meld / lay off / discard, results, game over
  table/hearts-table.ts     Hearts table (spec 12): extends TrickTable with passing, score panel, dialogs
  table/spades-table.ts     Spades table (spec 17 §8, spec 12 §8): bidding panel, bid badges, team score panel, dialogs
  table/poker-table.ts      Poker table (spec 19 §4), extends TableBase: betting and draw action bar, chip piles and
                            flights, showdown, regulars coming and going (PokerBank, implemented in main.ts over
                            the profile, or a guest profile in memory for demos), out of chips, leaving
  table/blackjack-table.ts  Blackjack table (spec 23 §4), extends TableBase: chip tray betting, deal from the shoe, hole-card flip,
                            move buttons with Hint, hand badges, payouts, regulars coming and going (BlackjackBank in main.ts)
  table/chip-meter.ts       The player's chip meter at the poker and blackjack tables (D-098)
  table/chips.ts            Chip piles (stacks of chip images with an amount, optionally drawn smaller) and flying chips
  table/fireworks.ts        Suit fireworks over the table when a solitaire game is won (spec 20 §8.5): a canvas, a dimmer, and a tap catcher
  table/kings-table.ts      Kings Corners table (spec 21 §7), extends TableBase: sprites laid out from the state after each
                            action, empty-pile outlines, tap / drag with glowing targets, pile moves, results, game over
  table/solitaire-table.ts  Solitaire table (spec 20 §8), extends TableBase with no opponents and an optional commentator:
                            sprites keyed by card key (Spider's `QS:3`), empty-pile outlines, tap / drag / Pyramid pairing,
                            bottom bar (moves, clock, Undo, Hint, Finish), No more moves dialog, Give up, game over
  style.css                 Classic Casino styles, in logical px
tests/logic/<area>/         Vitest suites for the engine-neutral logic, one folder per src/logic area, with each game's helpers
                            (simulateGame, playState, simulateDraw, simulateBlackjack). `MEASURE=100 npx vitest run
                            tests/logic/solitaire/measure.test.ts` prints the solitaire auto-player's win rates (spec 20 §7.4)
tests/renderer/             Screen tests in a simulated page (happy-dom, a dev-only tool): the main menu and setup screens,
                            tapped like a player (D-132). Typechecked with the renderer's DOM types (tsconfig.renderer.json)
tests/repo/                 Checks on files and configuration: art, icon, website, the spec's own index, app hardening
scripts/check-licenses.mjs  SBOM generator + license gate (also scans assets/ and spec/content/)
scripts/build-voices.py     Voice clips: Piper synthesis → Opus, incremental (D-048)
scripts/build-music.mjs     Music: fetch originals, verify SHA-256, encode to Opus (D-045)
scripts/generate-icon.mjs   App icon generator → build/icon.svg (spec 07 §App icon, D-067); --drafts <dir> writes all designs
scripts/render-icon.cjs     Renders build/icon.svg to build/icon.png (1024×1024, transparent) in an offscreen Electron window,
                            and build/icons/<n>x<n>.png for n = 16, 24, 32, 48, 64, 128, 256, 512 (Linux). The SVG is
                            shown as a block on a page that can't scroll, so no scrollbar gets into the capture (D-083);
                            tests/repo/app-icon.test.ts checks that the icon's border is transparent
scripts/generate-cards.mjs  Classic Casino deck generator → assets/themes/classic-casino/decks/<deck> (D-027, D-062);
                            outlines each deck's index font from assets/fonts with opentype.js (D-060); near-zero
                            coordinates are snapped to 0 because opentype.js 2.0.0 writes values like 3.5e-15 as "NaN" (D-075);
                            2.0.1 fixes that, and the snap stays (the output is the same).
                            --font <ttf> --out <dir> writes a trial deck for font auditions
scripts/generate-chips.mjs  Classic Casino poker chips → assets/themes/classic-casino/chips/<value>.svg (spec 07 §Poker
                            chips, D-091); values outlined from Fira Sans Condensed Bold with opentype.js
scripts/generate-portraits.mjs  Classic Casino character portraits → assets/themes/classic-casino/portraits/<id>/<expression>.svg
                            (spec 07 §Character portraits, D-110); shown by src/renderer/portrait.ts, which falls back to the
                            placeholder circle for a character without art
scripts/capture.cjs         Offscreen screenshot tool (D-037)
scripts/run-local.sh        Build and run this checkout without installing (Linux, D-063)
scripts/install-local-launcher.sh  Adds the "FreeKards (local build)" desktop menu entry (D-063)
assets/themes/              Runtime-neutral theme assets (generated card SVGs committed)
assets/licenses/            CC0-1.0.txt and CC-BY-4.0.txt legal code, unmodified, for the Licenses tab (D-066)
assets/fonts/               Bundled OFL fonts, each with its OFL.txt: Fira Sans (interface, loaded by
                            style.css @font-face); Fira Sans Condensed and Nunito ExtraBold (card-generator
                            inputs only, D-060, D-062)
scripts/license-policy.mjs  Allowed licenses + runtime exceptions (mirrors spec 09 §2)
sbom/                       assets.json, build-tools.json (hand-kept); code.cdx.json, dev.cdx.json (generated)
build/                      electron-builder resources: icon.svg (source), icon.png (1024×1024), icons/ (Linux sizes);
                            all generated by `npm run icon` and committed
```
Generated and ignored by git: `node_modules/`, `dist/` (renderer), `dist-electron/` (main and
preload), `release/` (installers), `dist-site/` (the website, spec 22), `coverage/`.

## npm scripts
| Script | What it does |
|--------|--------------|
| `npm run dev` | Vite dev server for the renderer on port 5173. Run Electron against it with `VITE_DEV_SERVER_URL=http://localhost:5173 electron .`. |
| `npm run typecheck` | Typechecks all five tsconfig projects. |
| `npm run build` | Typecheck, then Vite build to `dist/renderer`, then tsc for main and preload to `dist-electron`. |
| `npm start` | Build, then launch Electron. |
| `npm test` | Vitest, run once. |
| `npm run lint` | Biome's linter over the code (`biome.json`, D-133). |
| `npm run format` / `npm run format:check` | Format the code with Biome, or only check it (CI). |
| `npm run licenses` | Regenerate the SBOMs and run the license gate. |
| `npm run voices` | Generate or refresh character voice clips (Python 3 + ffmpeg; sets up Piper in `.cache/`). `--force` regenerates all. |
| `npm run music` | Rebuild `assets/audio/music/*.opus` from the verified originals (needs ffmpeg with libopus). |
| `npm run cards` | Regenerate the Classic Casino card SVGs (deterministic; commit the result). |
| `npm run chips` | Regenerate the Classic Casino poker chip SVGs (deterministic; commit the result). |
| `npm run icon` | Regenerate `build/icon.svg` and render `build/icon.png` plus `build/icons/` (commit all). electron-builder makes the Windows `.ico` from `icon.png`. |
| `npm run capture -- <page> <out.png> [w] [h] [ms,ms…]` | Offscreen screenshots (D-037). Build first. Env `CAPTURE_INIT_JS` runs JS in the page and reloads (e.g. to seed demo profiles into localStorage). |
| `npm run dist` / `dist:win` / `dist:linux` | Build, check licenses, then build installers with electron-builder. |

## Running a local build (D-063)
To try the current checkout on a Linux desktop without installing it:
- **Once:** run `scripts/install-local-launcher.sh`. It writes
  `~/.local/share/applications/freekards-local.desktop`, a menu entry named
  **FreeKards (local build)**, with the app icon (`build/icon.png`). Run it again if the repo moves
  (or to pick up the icon, for an entry made before D-067). Remove the entry by deleting that file.
- **Each time:** open **FreeKards (local build)** from the menu. `scripts/run-local.sh` loads nvm,
  runs `npm run build` on whatever branch is checked out, and starts the repo's Electron (a few
  seconds). A notification names the branch and commit, and says if there are uncommitted changes.
  If the build fails, a notification points to `.cache/run-local.log`.
- It shares player data with an installed FreeKards (`~/.config/cardtable`, D-034). Only one copy of
  the app runs at a time (single-instance lock), so the launcher refuses to start while the installed
  app is open.
- From a terminal, `npm start` does the same build-and-run.

## Renderer implementation notes (D-035)
- The stage element is sized to the logical viewport and scaled with a CSS `transform: scale()`
  (origin top-left). All CSS px inside it are logical units.
- Vite bundles `spec/content` and `assets/` through `import.meta.glob` (eager). Small SVGs are
  inlined as data URIs and larger ones are emitted as files. The CSP allows `img-src 'self' data:`.
  `server.fs.allow` includes the repo root, so the dev server can reach both folders.
- Audio: one `AudioContext` with master → music/sfx/voice `GainNode`s. Files are bundled through
  `import.meta.glob('assets/audio/**')` and decoded with `decodeAudioData`. Music crossfades are
  scheduled against `AudioContext.currentTime`, polled every 250 ms, so a suspended (hidden) app keeps
  its place. Electron's default autoplay policy lets music start without a user gesture. In a
  browser, the context resumes on the first pointer press.
- Card motion: each card is one absolutely positioned element. A move sets the final `transform`
  and plays a Web Animations keyframe from the old to the new transform, with `fill: backwards` so
  staggered delays hold the start position.
- Card gestures (spec 16 §3) use Pointer Events on the card layer: `pointerdown` starts a gesture
  and calls `setPointerCapture` (inside try/catch), so `pointermove`/`pointerup` keep arriving when the
  finger leaves the card. Window coordinates become logical units through
  `(client − stage rect origin) / viewport scale`. A dragged card cancels its running animations and
  sets its `transform` directly on every move. `touch-action: none` on the page removes the browser's
  touch delay and gestures.
- Preferences use `localStorage` (Electron keeps it in the `cardtable` userData folder, D-034). All
  access is wrapped in try/catch.

## Process model (D-019)
- **[Confirmed]** The main process (`src/main/main.cts`) creates the window, enforces the single-instance
  lock, and manages the lifecycle. It will also handle file system access (settings, saves,
  statistics) through IPC when those features arrive.
- **[Confirmed]** The renderer runs the whole game: logic layer plus presentation.
- **[Confirmed]** Security settings: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`,
  `webviewTag: false`. The preload script exposes only `window.freekards`, currently
  `{ platform, versions, store, credits }`. Main and preload compile to CommonJS `.cjs`, because sandboxed preloads
  must be CommonJS.
- **[Confirmed]** Runtime notices (D-066): `ipcMain.handle('credits:open-notice', which)`, exposed as
  `window.freekards.credits.openNotice('electron' | 'chromium')`. It opens one of two files next to
  the executable with `shell.openPath`: `LICENSE.electron.txt` (falling back to `LICENSE`, its name
  in an unpackaged run under `node_modules/electron/dist`) or `LICENSES.chromium.html`. It resolves to
  `false` if the file is missing. Any other value is rejected. Without the bridge (browser preview), the
  Credits screen says the notices are available in the installed app.
- **[Confirmed]** Document store (D-051): `ipcMain.handle('store:read' | 'store:write')` in the main
  process, exposed as `window.freekards.store.read(name)` / `.write(name, text)`. Files live at
  `<userData>/data/<name>.json` (names must match `[a-z0-9-]{1,40}`, max 5 MB, must be valid JSON),
  written to `.tmp`, the old file copied to `.bak`, then renamed. Reads fall back to `.bak` if the
  main file is missing or not valid JSON.
- **[Confirmed]** No remote content. A Content-Security-Policy in `index.html` allows only `'self'`
  (plus `ws://localhost:*` for the Vite dev server, which the production build removes: the
  `productionCsp` plugin in `vite.config.ts`, tested, D-129). In-app navigation is blocked.
  `window.open` is denied, and only `https` links open in the system browser through
  `shell.openExternal` (D-129).
- **[Confirmed]** Device permissions (D-129): the default session refuses every permission request
  and check (camera, microphone, location, notifications, and the rest); the game needs none.
- **[Confirmed]** Electron fuses (D-129), set by electron-builder's `electronFuses` when packaging:
  RunAsNode off, NODE_OPTIONS off, Node inspector flags off, embedded asar integrity validation on,
  only load the app from `app.asar`, cookie encryption on. File-protocol privileges stay on, because
  the renderer fetches its own sounds over `file://`. Checked on a packaged Linux build with
  `npx @electron/fuses read --app …` (and `ELECTRON_RUN_AS_NODE=1` no longer runs code); the CI Mac
  launch test checks the Mac build starts.

## Native feel
- **[Confirmed]** Standard OS window frame, 1280×800 by default (minimum 960×600), shown maximized
  once ready, with felt-green background `#0b5d2a` to avoid a white flash. No application menu on
  Windows and Linux (`Menu.setApplicationMenu(null)`). On macOS (D-119) the standard menus are built
  from Electron's roles (app menu, Edit, View with full screen, Window), since a Mac always shows a
  menu bar and Cmd+Q, Cmd+H, and copy and paste depend on it. Closing the window quits the app on
  every platform, macOS included.
- **[Confirmed]** The renderer turns off text selection, the context menu, ctrl+wheel zoom, and browser
  touch gestures (`touch-action: none`).
- **[Confirmed]** App icon (D-067): `build/icon.png`, found by electron-builder through
  `directories.buildResources: build`, for the Windows installer, executable, and shortcuts. Linux uses
  `linux.icon: build/icons`, a set of 16 to 512 px PNGs installed into the hicolor theme. A 1024 px
  icon alone is not enough there, because the hicolor theme on Debian and Mint has no 1024×1024 folder
  and the menu would fall back to a generic icon. macOS uses `mac.icon: build/icon-mac.png` (D-119):
  the same tile shrunk onto Apple's icon grid (824 px in 1024, with Apple's soft shadow), made by
  `npm run icon`; electron-builder turns it into the `.icns`. An unpackaged run on Linux (`npm start`, the local-build launcher) sets the
  `BrowserWindow` `icon` to the same file, and the **FreeKards (local build)** menu entry uses it too.
- **[Proposed]** Window position and size remembered between runs.

## Packaging and installers (`electron-builder.yml`)
- **[Confirmed]** Internal identity (D-034, **never change**): appId `io.github.richarddlarson.cardtable`,
  `nsis.guid` `603b3361-eb1a-4e18-9d18-ef44b2392b21`, npm package name `cardtable` (the `.deb` name is
  `freekards`, D-043). The main
  process sets `userData` to `<appData>/cardtable` and calls `app.setAppUserModelId(appId)` on Windows
  before the app is ready. Display: productName `FreeKards`, Linux `executableName: freekards`. Artifact names follow
  `FreeKards-<version>-<os>-<arch>.<ext>`, written to `release/`.
- **[Confirmed]** The app contains `dist-electron/**/*.cjs`, `dist/renderer/**`, and `package.json`,
  in an asar archive. `sbom/` and `LICENSE` (as `LICENSE.FreeKards.txt`) go into the app's
  resources folder, so the Credits screen can read them. electron-builder adds Electron's own
  `LICENSE.electron.txt` and `LICENSES.chromium.html` to the install folder.
- **[Confirmed]** Windows: NSIS `.exe` for x64 and for arm64. Assisted installer (`oneClick: false`),
  per user, no admin rights or elevation, fixed install folder, Start-menu and desktop shortcuts,
  and the MIT license shown during install.
- **[Confirmed]** Linux: `.deb` (primary, D-032) and AppImage (portable) for x64 and arm64, category `Game`.
  The `.deb` package is named `freekards`, with `Replaces`/`Conflicts: cardtable` set through fpm (D-043).
  The target is Linux Mint and other Debian/Ubuntu derivatives.
- **[Confirmed]** macOS (D-119): one **universal** app (Intel x64 and Apple Silicon arm64 in one
  bundle) in a drag-to-Applications `.dmg` titled FreeKards, named `FreeKards-<version>-mac-universal.dmg`.
  Category `public.app-category.card-games`, minimum macOS 13 Ventura (Electron 45's floor, so Intel
  Macs from about 2017 on). Signed **ad hoc** (`identity: '-'`, no Apple Developer ID yet, Q3) with
  the hardened runtime off, which an ad-hoc signature needs for Electron's frameworks to load.
  electron-builder downloads its `dmgbuild` bundle to make the disk image (listed in
  `sbom/build-tools.json`).

## Licensing and SBOM (per core spec 09) (D-020)
- **SBOMs are generated from `package-lock.json` only** (`cyclonedx-npm --package-lock-only`, D-046).
  Earlier they were generated from `node_modules`, whose hidden lockfile goes stale whenever Vite or
  Vitest write caches or the package is renamed. That silently dropped package hashes and made CI's
  SBOM drift check fail. Reading the lockfile makes the SBOM identical on every machine and in every
  `node_modules` state. It also lists optional, platform-specific packages (such as other OSes' build
  binaries) that aren't installed locally.
- **[Confirmed]** `npm run licenses` runs `scripts/check-licenses.mjs`, which:
  1. runs `cyclonedx-npm --spec-version 1.6 --output-reproducible --flatten-components` twice:
     `--omit dev` writes `sbom/code.cdx.json` (shipped), and the full tree writes `sbom/dev.cdx.json`;
  2. adds the Electron runtime to `code.cdx.json` as a `framework` component with the properties
     `freekards:scope=runtime` and `freekards:license-exception=D-016`;
  3. fails on any shipped component whose SPDX expression doesn't satisfy the allowed list (OR = either
     side, AND = both sides, WITH exceptions ignored), except runtime-exception components;
  4. fails on any development component with no license, and lists the other non-allowed
     development licenses as **build-only**. They are acceptable under spec 09 §2 because none of
     them ship and none put conditions on our output. As of D-020 these are lightningcss (MPL-2.0,
     Vite's CSS minifier), the BlueOak-1.0.0 utilities (minimatch, tar, lru-cache, and others),
     argparse (Python-2.0), and truncate-utf8-bytes (WTFPL);
  5. checks `sbom/assets.json` (required fields, origin values, allowed license, attribution for
     CC-BY), checks that every file under `assets/` matches a register `path` glob (`*`, `**`, `?`),
     and checks the required fields in `sbom/build-tools.json`.
- **[Confirmed]** Both generated SBOMs are committed. The output is reproducible, so they change only
  when dependencies change.
- **Security advisories in build tools** (D-129, D-140, D-141): fix by updating within the allowed
  range first (`npm update <pkg>`); if the fix is only in a newer major, override it in `package.json`
  `overrides` when the API the build tools use is unchanged, and check every installer in CI. Current
  overrides: `minimatch` 9 and 10 → 11.0.10 (D-129); `tar` → 8.1.3 (D-140), whose new API still covers
  the calls the build makes, until `electron-builder` 27 needs no override (R-015). An alert that can't be fixed either way is
  dismissed on GitHub as "tolerable risk" with the reason in the dismissal, and tracked in the roadmap
  (`glob`, until `electron-builder` 27: R-015).
- **[Confirmed]** `scripts/license-policy.mjs` holds the allowed list and the runtime exceptions. It
  must match spec 09 §2 exactly.
- **[Confirmed]** (D-016) Runtime platform exception: Electron (MIT) and the Chromium build it bundles, with
  that build's third-party components, some under other licenses such as LGPL for FFmpeg. Electron's
  own `LICENSE` and `LICENSES.chromium.html` ship unmodified in the installed app and are linked from
  the Credits screen.

## CI (D-040, D-041, D-042)
- **[Confirmed]** Public GitHub repository with GitHub Actions builds (D-007, D-012). The workflow is
  `.github/workflows/build.yml` (name `build`).
- **Triggers:** push to `main` (that is, a merged PR), push of a `v*` tag, pull requests, and manual
  runs (`workflow_dispatch`). Session branches are built through their PR (D-059), not on every
  branch push, so each change isn't built twice. A concurrency group per workflow and ref cancels superseded runs.
- **Permissions:** `contents: read` for the whole workflow. Only the `release` job gets
  `contents: write`, plus `id-token: write` and `attestations: write` to sign the attestations.
- **Release integrity (D-129):** the `release` job writes `SHA256SUMS` for the installers and
  attaches it, and creates a GitHub build-provenance attestation for every installer
  (`actions/attest-build-provenance`). Anyone can check a download with `sha256sum -c` against
  `SHA256SUMS`, or with `gh attestation verify <file> --repo richarddlarson/freekards`, which proves it
  was built by this workflow from the tagged commit.
- **Retry when GitHub has no machine (D-127):** `.github/workflows/retry.yml` (name `retry`) runs
  when a `build` run finishes as a failure, on attempts 1 and 2 only (so at most 3 attempts in all).
  It lists the attempt's failed and cancelled jobs. If every one of them ran **zero steps** and carries
  GitHub's annotation "The job was not acquired by Runner of type hosted…", it runs
  `gh run rerun <run> --failed`. Otherwise it leaves a notice and does nothing, so a real failure
  always waits for a person. It uses only the preinstalled `gh` (no third-party actions), checks
  nothing out, and has `actions: write` and `checks: read` only. Like every `workflow_run` workflow,
  it runs from the copy on `main`, so it can't be exercised on a pull request. Its logic was checked
  by a dry run against past runs (the two runner shortages re-run; real test and launch failures and
  successful runs are left alone).
- **Job `check`** (`ubuntu-latest`), in this order:
  1. checkout, then setup-node with `node-version-file: .nvmrc` and the npm cache;
  2. `npm ci`;
  3. `npm run licenses`, then `git diff --exit-code -- sbom/code.cdx.json sbom/dev.cdx.json`.
     A committed SBOM that is out of date fails the build. This runs **before** the tests and the
     build on purpose: Vite and Vitest write caches into `node_modules` (`.vite`, `.vite-temp`,
     `.vitest-cache`), which makes npm's hidden lockfile stale, so a later `npm ls` drops the package
     hashes and dev flags from the dev SBOM. The same applies locally: regenerate SBOMs right after
     `npm ci`;
  4. `npm run lint`, then `npm run format:check` (D-133);
  5. `npm test`;
  6. `npm run build`.
- **Job `build`** (needs `check`), a matrix on **native runners**, with `fail-fast: false`:

  | Runner | OS / arch | electron-builder targets | Artifact name |
  |--------|-----------|--------------------------|---------------|
  | `windows-latest` | Windows x64 | `--win nsis --x64` | `freekards-win-x64` |
  | `windows-11-arm` | Windows arm64 | `--win nsis --arm64` | `freekards-win-arm64` |
  | `ubuntu-latest` | Linux x64 | `--linux deb AppImage --x64` | `freekards-linux-x64-deb`, `freekards-linux-x64-appimage` |
  | `ubuntu-24.04-arm` | Linux arm64 | `--linux deb AppImage --arm64` | `freekards-linux-arm64-deb`, `freekards-linux-arm64-appimage` |
  | `macos-15` | macOS, Apple Silicon | `--mac dmg --universal` | `freekards-mac-universal` |

  Each matrix entry: checkout, setup-node, a cache of Electron and electron-builder downloads
  (keyed on OS, arch, and the `package-lock.json` hash), `npm ci`, `npm run build`, then
  `npx electron-builder <targets> --<arch> --publish never`. The Mac entry sets
  `CSC_FOR_PULL_REQUEST=true`: electron-builder otherwise skips all Mac signing on pull-request builds,
  even the secret-free ad-hoc signature, and the launch test would see an unsigned app (D-119). It uploads **one artifact per installer
  type** (D-057): `release/*.exe` on Windows, on Linux `release/*.deb` and `release/*.AppImage`
  separately, and `release/*.dmg` on macOS. The Mac build caches `~/Library/Caches/electron` and
  `~/Library/Caches/electron-builder` as well. Each is kept for **14 days**, and the job fails if an expected installer is missing.
  Both Linux packages still come from one build per arch, so the split costs no runner time.
- **Job `mac-launch`** (needs `build`; D-119): on `macos-15` (Apple Silicon) and `macos-15-intel`
  (Intel; GitHub retires its Intel Mac runners around August 2027), it mounts the `.dmg`, checks that
  the app holds both `x86_64` and `arm64` code and a valid ad-hoc signature, starts it, and fails if
  it is no longer running after 25 seconds. A screenshot of the runner's screen and the app's log are
  kept as the `mac-launch-<arch>` artifact. Gatekeeper's first-run prompt only appears for downloaded
  files, so a person tests that.
- **Job `release`** (only for `v*` tags; needs `build` and `mac-launch`; `contents: write`): fails unless the tag is
  `v` + the `package.json` version, then downloads the installer artifacts (`freekards-*`) and runs `gh release create <tag>
  --draft --generate-notes`, with `--prerelease` for `0.x` versions (D-069) and `--notes` set to
  `.github/release-header.md` (with `<version>` filled in), which gh puts before the generated notes.
  It attaches every installer plus `sbom/*.json` and `LICENSE`. Nothing is published automatically.
- **Actions** are GitHub's own (`actions/checkout`, `setup-node`, `cache`, `upload-artifact`,
  `download-artifact`, all MIT), each pinned to a full commit SHA with a version comment, and listed in
  `sbom/build-tools.json` (spec 09 §3c). The release step uses the `gh` CLI preinstalled on the
  runner, so no third-party action is needed. To update an action: look up the new release's commit
  SHA, update both the workflow and `build-tools.json`, and check its license is still permissive.

### How to cut a release (D-041, D-069)
1. On the session branch, set `version` in `package.json` and run `npm install --package-lock-only`
   so the lockfile matches. Bring the root `README.md` up to date (the current release, games, and
   features), and add the release to `CHANGELOG.md` (the same items as its "What's new", in brief,
   under Added / Changed / Fixed). Commit with the spec updates for the release. The owner merges the
   session PR as usual (D-059).
2. After the merge, with the owner's go-ahead, tag the merge commit on an up-to-date `main`:
   `git tag -a vX.Y.Z -m "FreeKards vX.Y.Z"`, then `git push origin vX.Y.Z`. The tag must match the
   `package.json` version (CI checks this).
3. Wait for the `build` workflow on the tag. It creates a **draft** GitHub Release with all
   installers, the SBOMs, and `LICENSE`, marked as a pre-release for `0.x`.
4. Add a **What's new in vX.Y.Z** section at the top of the draft's notes, written for players
   (new games and features, then fixes), above the download guide (`gh release edit --notes-file`).
5. The owner reviews the draft (notes, files, a test install), then clicks **Publish release**.
   Publishing a full release redeploys the website with the new download links (spec 22 §6).

**Tag a commit the website wasn't already deployed from (D-137).** If the session PR changed the site
(`site/`, `scripts/build-site.mjs`, or `pages.yml`), its merge commit deploys the site when it lands
on `main`, while the old release is still the latest. Tagging that same commit makes the release's
redeploy do nothing (spec 22 §6). So when the session changed the site, put the version bump in a
release PR of its own, merged after the session PR, and tag that PR's merge commit.

If the tag build fails **before the draft release exists**, nothing has been published: delete the
tag (`git push origin --delete vX.Y.Z` and `git tag -d vX.Y.Z`), fix the problem through a session PR
as usual, then tag the new merge commit (D-084). Once a release has been published, never move its
tag; release a new patch version instead.

### Unsigned installers (D-068; Q3 open)
The installers are not code-signed yet. The release notes (`.github/release-header.md`) and the
README explain the steps below to users:
- **Windows:** SmartScreen shows "Windows protected your PC" the first time the installer runs. The
  user has to click **More info → Run anyway**. Microsoft Edge may also warn when downloading the
  `.exe`. The warning fades once a release builds download reputation, and disappears with signing.
- **Linux:** no signing is involved. The AppImage needs to be marked executable before it runs.
- **macOS** (D-119): the app is signed ad hoc but not notarized, so the first time it opens macOS says
  "Apple could not verify FreeKards is free of malware". The user clicks **Done**, then
  **System Settings → Privacy & Security → Open Anyway** (within about an hour) and enters their
  password; after that it opens normally. Without the ad-hoc signature, Apple Silicon Macs would call
  the app "damaged", with no fix short of a Terminal command. An Apple Developer ID ($99 a year) and
  notarization would remove the prompt (Q3).
