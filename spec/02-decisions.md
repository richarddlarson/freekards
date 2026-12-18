# 02 — Decision Log

One entry per decision, numbered `D-NNN`, newest at the bottom. Entries are never deleted. When a later
decision overrides one, the earlier entry is marked **Superseded by D-xxx**.

Template:

```
## D-NNN — Title
- Date: YYYY-MM-DD
- Status: Accepted | Superseded by D-xxx
- Decision: what was decided
- Why: the reasoning and the alternatives considered
```

---

## Index

Every decision by number (kept in step with the entries by `tests/repo/spec.test.ts`, D-132). The
entries below are in the order they were written, which is almost, but not quite, numeric.

- [D-001](#d-001--project-location-and-version-control) Project location and version control
- [D-002](#d-002--the-spec-folder-is-the-source-of-truth) The spec folder is the source of truth
- [D-003](#d-003--target-platforms) Target platforms
- [D-004](#d-004--electron-as-the-first-runtime-with-an-engine-neutral-spec) Electron as the first runtime, with an engine-neutral spec
- [D-005](#d-005--character-voices-are-pre-generated-text-to-speech-clips) Character voices are pre-generated text-to-speech clips
- [D-006](#d-006--hearts-is-built-first) Hearts is built first
- [D-007](#d-007--source-hosting-and-release-builds) Source hosting and release builds
- [D-008](#d-008--hearts-rule-variants-chosen-per-game) Hearts rule variants chosen per game
- [D-009](#d-009--the-app-supports-themes-from-the-start) The app supports themes from the start
- [D-010](#d-010--opponent-roster-picked-by-the-player-with-layered-difficulty) Opponent roster, picked by the player, with layered difficulty
- [D-011](#d-011--development-toolchain) Development toolchain
- [D-012](#d-012--public-repository-from-day-one) Public repository from day one
- [D-013](#d-013--mit-license) MIT license
- [D-014](#d-014--third-party-code-and-assets-permissive-licenses-only) Third-party code and assets: permissive licenses only
- [D-015](#d-015--sbom-shipped-in-the-app) SBOM shipped in the app
- [D-016](#d-016--runtime-platform-license-exception) Runtime platform license exception
- [D-017](#d-017--electron-toolchain-versions-pinned-exactly) Electron toolchain versions, pinned exactly
- [D-018](#d-018--source-tree-layout-with-logic-isolation-enforced-by-the-compiler) Source tree layout, with logic isolation enforced by the compiler
- [D-019](#d-019--electron-process-model-and-security-settings) Electron process model and security settings
- [D-020](#d-020--sbom-generation-and-license-gate-tooling) SBOM generation and license gate tooling
- [D-021](#d-021--npm-install-scripts-gated) npm install scripts gated
- [D-022](#d-022--card-ids-deck-order-and-seat-numbering) Card ids, deck order, and seat numbering
- [D-023](#d-023--mulberry32-random-generator-and-fisheryates-shuffle) Mulberry32 random generator and Fisher–Yates shuffle
- [D-024](#d-024--how-the-hearts-engine-reads-the-rules) How the Hearts engine reads the rules
- [D-025](#d-025--basic-hearts-ai) Basic Hearts AI
- [D-026](#d-026--github-repository-and-commit-identity) GitHub repository and commit identity
- [D-027](#d-027--card-art-generated-deck-now-public-domain-court-art-later) Card art: generated deck now, public-domain court art later
- [D-028](#d-028--display-targets-and-resolution-scaling) Display targets and resolution scaling
- [D-029](#d-029--landscape-only) Landscape only
- [D-030](#d-030--first-character-roster) First character roster
- [D-031](#d-031--canonical-content-data-lives-in-speccontent) Canonical content data lives in spec/content
- [D-032](#d-032--linux-target-linux-mint-and-other-debianubuntu-derivatives) Linux target: Linux Mint and other Debian/Ubuntu derivatives
- [D-033](#d-033--product-name-freekards-kept-with-trademark-precautions) Product name "FreeKards" kept, with trademark precautions
- [D-034](#d-034--internal-identity-separate-from-the-brand) Internal identity separate from the brand
- [D-035](#d-035--first-playable-hearts-table) First playable Hearts table
- [D-036](#d-036--engine-neutral-presentation-logic-layout-math-and-dialogue-director) Engine-neutral presentation logic: layout math and dialogue director
- [D-037](#d-037--development-screenshot-tool) Development screenshot tool
- [D-038](#d-038--audio-system) Audio system
- [D-039](#d-039--audio-sources-kenney-casino-audio-effects-and-freepd-music) Audio sources: Kenney Casino Audio (effects) and FreePD (music)
- [D-040](#d-040--ci-workflow-check-job-plus-native-installer-matrix) CI workflow: check job plus native installer matrix
- [D-041](#d-041--releases-are-drafts-created-from-version-tags) Releases are drafts created from version tags
- [D-042](#d-042--ci-actions-pinned-by-sha-and-listed-in-the-build-tools-sbom) CI actions pinned by SHA and listed in the build-tools SBOM
- [D-043](#d-043--the-deb-package-name-shows-the-brand) The .deb package name shows the brand
- [D-044](#d-044--music-track-chooser) Music track chooser
- [D-045](#d-045--all-10-music-tracks-re-encoded-to-opus-64-kbps) All 10 music tracks, re-encoded to Opus 64 kbps
- [D-046](#d-046--sboms-are-generated-from-the-lockfile) SBOMs are generated from the lockfile
- [D-047](#d-047--voice-engine-piper-with-a-clean-voice-model-shortlist) Voice engine: Piper, with a clean voice-model shortlist
- [D-048](#d-048--voice-clip-pipeline-and-in-game-voice-playback) Voice clip pipeline and in-game voice playback
- [D-049](#d-049--local-player-profiles-with-a-whos-playing-picker) Local player profiles with a "Who's playing?" picker
- [D-050](#d-050--kardcoin-economy-first-version) KardCoin economy (first version)
- [D-051](#d-051--profiles-stored-as-a-json-document-through-the-runtime) Profiles stored as a JSON document through the runtime
- [D-052](#d-052--the-currency-is-named-kardcoins) The currency is named "KardCoins"
- [D-053](#d-053--a-per-player-settings-panel) A per-player Settings panel
- [D-054](#d-054--card-order-setting-low-cards-on-the-left-or-on-the-right) Card order setting: low cards on the left or on the right
- [D-055](#d-055--card-response-setting-and-drag-to-play) Card response setting and drag to play
- [D-056](#d-056--game-speed-setting) Game speed setting
- [D-057](#d-057--one-ci-artifact-per-installer-type) One CI artifact per installer type
- [D-058](#d-058--esc-opens-and-closes-the-pause-menu) Esc opens and closes the pause menu
- [D-059](#d-059--one-pull-request-per-working-session) One pull request per working session
- [D-060](#d-060--fira-sans-for-the-interface-jumbo-outlined-indices-on-the-cards) Fira Sans for the interface, jumbo outlined indices on the cards
- [D-061](#d-061--bigger-cards-for-the-players-hand-and-the-trick) Bigger cards for the player's hand and the trick
- [D-062](#d-062--card-decks-a-per-player-choice-starting-with-classic-and-rounded) Card decks: a per-player choice, starting with Classic and Rounded
- [D-063](#d-063--run-local-builds-from-a-desktop-menu-entry) Run local builds from a desktop menu entry
- [D-064](#d-064--card-order-never-reverses-the-suits) Card order never reverses the suits
- [D-065](#d-065--face-up-hands-show-hearts-spades-diamonds-clubs) Face-up hands show hearts, spades, diamonds, clubs
- [D-066](#d-066--about--credits-screen) About & Credits screen
- [D-067](#d-067--app-icon-three-fanned-cards-on-the-felt) App icon: three fanned cards on the felt
- [D-068](#d-068--windows-installers-stay-unsigned-for-now) Windows installers stay unsigned for now
- [D-069](#d-069--first-release-v010-as-a-pre-release) First release: v0.1.0, as a pre-release
- [D-070](#d-070--spades-rules-first-version) Spades rules (first version)
- [D-071](#d-071--spades-computer-players) Spades computer players
- [D-072](#d-072--spades-screens-and-a-shared-trick-taking-table) Spades screens, and a shared trick-taking table
- [D-073](#d-073--spades-statistics-and-kardcoins) Spades statistics and KardCoins
- [D-074](#d-074--spades-dialogue) Spades dialogue
- [D-075](#d-075--card-generator-guards-against-invalid-path-numbers) Card generator guards against invalid path numbers
- [D-076](#d-076--gin-rummy-rules-first-version) Gin Rummy rules (first version)
- [D-077](#d-077--rummy-500-rules-first-version) Rummy 500 rules (first version)
- [D-078](#d-078--gin-rummy-and-rummy-500-computer-players) Gin Rummy and Rummy 500 computer players
- [D-079](#d-079--gin-rummy-and-rummy-500-statistics-and-kardcoins) Gin Rummy and Rummy 500 statistics and KardCoins
- [D-080](#d-080--gin-rummy-and-rummy-500-dialogue) Gin Rummy and Rummy 500 dialogue
- [D-081](#d-081--gin-rummy-and-rummy-500-screens-and-a-shared-base-for-every-table) Gin Rummy and Rummy 500 screens, and a shared base for every table
- [D-082](#d-082--a-rules-screen-for-every-game) A Rules screen for every game
- [D-083](#d-083--app-icon-renders-without-scrollbars) App icon renders without scrollbars
- [D-084](#d-084--longer-test-time-limit-and-re-tagging-a-failed-release-build) Longer test time limit, and re-tagging a failed release build
- [D-085](#d-085--gin-rummy-discard-prompt-says-lowest-deadwood-after-discard) Gin Rummy discard prompt says "Lowest deadwood after discard"
- [D-086](#d-086--felt-texture-and-a-choice-of-table-colors) Felt texture and a choice of table colors *(proposed)*
- [D-087](#d-087--felt-texture-that-holds-up-on-4k-screens) Felt texture that holds up on 4K screens *(proposed)*
- [D-088](#d-088--poker-five-card-draw-fixed-limit-for-kardcoins) Poker: Five-Card Draw, fixed limit, for KardCoins *(proposed)*
- [D-089](#d-089--five-card-draw-computer-players) Five-Card Draw computer players *(proposed)*
- [D-090](#d-090--the-casino-regulars-computer-players-with-their-own-kardcoins) The casino regulars: computer players with their own KardCoins *(proposed)*
- [D-091](#d-091--poker-chips-and-chip-sounds) Poker chips and chip sounds *(proposed)*
- [D-092](#d-092--poker-screens-and-the-regulars-at-the-table) Poker screens and the regulars at the table *(proposed)*
- [D-093](#d-093--poker-dialogue) Poker dialogue *(proposed)*
- [D-094](#d-094--poker-chips-15-times-bigger) Poker chips 1.5 times bigger
- [D-095](#d-095--chip-stacks-build-up-when-players-sit-down) Chip stacks build up when players sit down *(proposed)*
- [D-096](#d-096--lower-poker-stakes) Lower poker stakes
- [D-097](#d-097--chips-visibly-fly-when-players-ante-bet-and-win) Chips visibly fly when players ante, bet, and win
- [D-098](#d-098--a-chip-meter-for-the-players-own-chips) A chip meter for the player's own chips *(proposed)*
- [D-099](#d-099--the-pause-menu-is-centered-and-nobody-talks-while-the-game-is-paused) The pause menu is centered, and nobody talks while the game is paused
- [D-100](#d-100--say-why-play-continues-after-a-tie-at-the-end-of-a-game) Say why play continues after a tie at the end of a game
- [D-101](#d-101--pushes-merges-and-ci-waits-run-in-a-background-agent) Pushes, merges, and CI waits run in a background agent
- [D-102](#d-102--solitaire-five-games-klondike-draw-by-choice-kardcoins-and-an-optional-commentator) Solitaire: five games, Klondike draw by choice, KardCoins, and an optional commentator
- [D-103](#d-103--solitaire-rules-one-engine-for-all-five-games) Solitaire rules: one engine for all five games *(proposed)*
- [D-104](#d-104--solitaire-help-hint-no-more-moves-finish-and-undo) Solitaire help: Hint, No more moves, Finish, and Undo *(proposed)*
- [D-105](#d-105--the-solitaire-table-and-setup-screen) The solitaire table and setup screen *(proposed)*
- [D-106](#d-106--solitaire-kardcoins-statistics-and-the-commentator) Solitaire KardCoins, statistics, and the commentator *(proposed)*
- [D-107](#d-107--solitaire-win-suit-fireworks) Solitaire win: suit fireworks
- [D-108](#d-108--solitaire-highlight-matches-when-dragging) Solitaire: Highlight matches when dragging *(proposed)*
- [D-109](#d-109--voice-clips-respell-words-the-speech-engine-would-spell-out) Voice clips: respell words the speech engine would spell out
- [D-110](#d-110--character-portraits-drawn-in-code-inked-cartoon-style) Character portraits: drawn in code, inked cartoon style
- [D-111](#d-111--portraits-for-dot-coach-the-professor-bernie-and-reggie) Portraits for Dot, Coach, The Professor, Bernie, and Reggie *(proposed)*
- [D-112](#d-112--faces-that-react-during-play) Faces that react during play *(proposed)*
- [D-113](#d-113--kings-corners-the-rules-with-the-draw-and-must-play-rules-as-setup-options) Kings Corners: the rules, with the draw and must-play rules as setup options
- [D-114](#d-114--kings-corners-computer-player) Kings Corners computer player
- [D-115](#d-115--kings-corners-screens) Kings Corners screens
- [D-116](#d-116--kings-corners-statistics-kardcoins-and-dialogue) Kings Corners statistics, KardCoins, and dialogue
- [D-117](#d-117--v100-the-first-full-release) v1.0.0: the first full release
- [D-118](#d-118--a-website-on-github-pages) A website on GitHub Pages
- [D-119](#d-119--macos-builds-one-universal-app-signed-ad-hoc) macOS builds: one universal app, signed ad hoc
- [D-120](#d-120--blackjack-regulars-at-the-table-chips-to-bet-a-hint-and-three-rule-options) Blackjack: regulars at the table, chips to bet, a Hint, and three rule options
- [D-121](#d-121--blackjack-table-stakes-and-screens) Blackjack table, stakes, and screens
- [D-122](#d-122--blackjack-hint-basic-strategy-for-the-tables-rules) Blackjack Hint: basic strategy for the table's rules
- [D-123](#d-123--blackjack-computer-players) Blackjack computer players
- [D-124](#d-124--blackjack-statistics-kardcoins-and-dialogue) Blackjack statistics, KardCoins, and dialogue
- [D-125](#d-125--kings-corners-foundation-piles-can-be-dragged) Kings Corners: foundation piles can be dragged
- [D-126](#d-126--the-score-panel-widens-to-fit-names) The score panel widens to fit names
- [D-127](#d-127--ci-re-runs-jobs-that-never-got-a-machine) CI re-runs jobs that never got a machine
- [D-128](#d-128--repository-protection-on-github) Repository protection on GitHub
- [D-129](#d-129--app-and-release-hardening) App and release hardening
- [D-130](#d-130--standard-repository-files) Standard repository files
- [D-131](#d-131--code-organized-by-game-with-shared-pieces-shared) Code organized by game, with shared pieces shared
- [D-132](#d-132--spec-and-test-housekeeping-a-decision-index-a-session-log-tests-by-area-screen-tests) Spec and test housekeeping: a decision index, a session log, tests by area, screen tests
- [D-133](#d-133--biome-for-linting-and-formatting-enforced-in-ci) Biome for linting and formatting, enforced in CI
- [D-134](#d-134--dependabot-prs-get-their-sboms-regenerated-by-hand-a-website-script-fix) Dependabot PRs get their SBOMs regenerated by hand; a website script fix
- [D-135](#d-135--install-steps-under-the-websites-suggested-download) Install steps under the website's suggested download
- [D-136](#d-136--v121-a-security-release-with-checksums-linked-on-the-website) v1.2.1: a security release, with checksums linked on the website
- [D-137](#d-137--tag-releases-on-a-commit-the-website-wasnt-deployed-from) Tag releases on a commit the website wasn't deployed from
- [D-138](#d-138--kings-corners-no-draw-needed-after-playing-a-card) Kings Corners: no draw needed after playing a card
- [D-139](#d-139--v130-the-kings-corners-optional-draw) v1.3.0: the Kings Corners optional draw
- [D-140](#d-140--dependabot-tar-alerts-the-build-tools-tar-updated-then-overridden-to-8) Dependabot tar alerts: the build tools' tar updated, then overridden to 8
- [D-141](#d-141--a-build-only-glob-alert-dismissed-until-electron-builder-27) A build-only glob alert dismissed until electron-builder 27
- [D-142](#d-142--rearranging-the-hand-drag-a-card-along-it-sort-puts-it-back) Rearranging the hand: drag a card along it, Sort puts it back
- [D-143](#d-143--rummy-the-players-own-order-is-a-fourth-arrange-view-mine) Rummy: the player's own order is a fourth Arrange view, Mine
- [D-144](#d-144--the-ci-agent-may-merge-on-the-owners-quoted-ok) The CI agent may merge on the owner's quoted OK
- [D-145](#d-145--nvmrc-pins-an-exact-node-version) .nvmrc pins an exact Node version
- [D-146](#d-146--v140-rearranging-the-hand) v1.4.0: rearranging the hand
- [D-147](#d-147--kings-corners-undo-takes-back-the-players-moves-this-turn) Kings Corners: Undo takes back the player's moves this turn
- [D-148](#d-148--v141-undo-in-kings-corners) v1.4.1: Undo in Kings Corners
- [D-149](#d-149--readme-badges) README badges

## D-001 — Project location and version control
- Date: 2026-11-23
- Status: Accepted
- Decision: All project files live in `~/dev/proj/freekards`, which is a local git repository with
  `main` as the default branch.
- Why: Requested in the kick-off prompt.

## D-002 — The spec folder is the source of truth
- Date: 2026-11-23
- Status: Accepted
- Decision: `/spec` holds every decision about look, feel, behavior, build, install, runtime, and
  process. It must be complete enough to rebuild the app from it alone. The kick-off prompt is kept
  verbatim in `00-provenance.md`.
- Why: Requested in the kick-off prompt.

## D-003 — Target platforms
- Date: 2026-11-23
- Status: Accepted
- Decision: Windows and Linux, each on ARM64 and x64. The app runs in its own native-feeling window
  and is delivered as an installer the end user can run herself.
- Why: The main device is an ARM Windows tablet, and the old Hoyle app cannot run on ARM.

## D-004 — Electron as the first runtime, with an engine-neutral spec
- Date: 2026-11-23
- Status: Accepted
- Decision: The first implementation uses Electron. Everything Electron-specific goes in
  `spec/runtimes/electron.md`. All other spec documents are engine-neutral, following the rules in
  `05-portability.md`, so the app can be rebuilt on another runtime such as Godot from the same core spec.
- Why: Electron gives the same rendering and audio everywhere and builds well for Windows ARM. The
  owner also wants to try other runtimes later and port the app by pointing at the existing spec.
  Alternatives considered: Tauri (weaker audio and WebKit on Linux, harder Windows ARM builds) and
  Godot (a possible future port).

## D-005 — Character voices are pre-generated text-to-speech clips
- Date: 2026-11-23
- Status: Accepted
- Decision: Each character has its own synthetic voice. Every dialogue line is turned into an audio
  clip once, ahead of time, with an offline text-to-speech tool, and the clips ship with the app. The
  app plays clips and never synthesizes speech at runtime. The text-to-speech tool and voice choices
  are an open question; the voice models must be licensed for redistribution.
- Why: Sounds the same on every machine and works offline. The operating systems' built-in voices
  vary widely in quality, especially on Linux.

## D-006 — Hearts is built first
- Date: 2026-11-23
- Status: Accepted
- Decision: Hearts is the first game. Building it also builds the shared foundation: table, cards,
  dealing and play animation, characters with speech bubbles and voice, sound, music, and settings.
- Why: It uses nearly every shared system, and it is a 4-player game with plenty of moments for
  character comments.

## D-007 — Source hosting and release builds
- Date: 2026-11-23
- Status: Accepted. Repository visibility superseded by D-012.
- Decision: The code lives in a private GitHub repository. GitHub Actions builds installers for all
  four targets on native runners. Runner details are in the runtime spec.
- Why: Real Windows ARM build machines, and a backup off this machine.

## D-008 — Hearts rule variants chosen per game
- Date: 2026-11-23
- Status: Accepted
- Decision: Hearts offers two rule sets, picked on the setup screen before each game: **Standard**
  and **Standard + Jack of Diamonds** (J♦ = −10). Full rules are in `06-hearts.md`.
- Why: Owner choice. Both are common, and having the choice costs very little.

## D-009 — The app supports themes from the start
- Date: 2026-11-23
- Status: Accepted
- Decision: The architecture supports interchangeable visual themes (cards, backs, table, chrome,
  character portraits, fonts, colors). The first theme is **Classic Casino**. A **Bright
  Illustrated** theme follows once basic gameplay works. See `07-themes.md`.
- Why: Owner choice. Building theme support in from the start avoids re-plumbing later.

## D-010 — Opponent roster, picked by the player, with layered difficulty
- Date: 2026-11-23
- Status: Accepted
- Decision: A roster of named characters, each with a personality and a skill adjustment. Before a
  game the player picks the opponents or chooses Random. A global **Easy / Medium / Hard** setting
  sets the baseline skill, and each character's adjustment is applied on top of it. See `08-characters.md`.
- Why: Owner choice. Variety and personality, with the overall challenge still in the player's control.

## D-011 — Development toolchain
- Date: 2026-11-23
- Status: Accepted
- Decision: The assistant installs the developer tools on the dev machine (Linux): Node.js LTS through
  nvm (per user, no sudo needed) and the GitHub CLI `gh`. The owner runs `gh auth login` himself.
- Why: Owner choice.

## D-012 — Public repository from day one
- Date: 2026-11-23
- Status: Accepted (replaces the "private" part of D-007; CI builds are unchanged)
- Decision: The GitHub repository is public from the first push.
- Why: Owner choice. FreeKards is an open-source project.

## D-013 — MIT license
- Date: 2026-11-23
- Status: Accepted
- Decision: The whole project, including original assets, is MIT-licensed:
  "Copyright (c) 2026 The FreeKards Contributors".
- Why: Owner choice. It is a simple, permissive, widely understood license.

## D-014 — Third-party code and assets: permissive licenses only
- Date: 2026-11-23
- Status: Accepted
- Decision: Everything shipped must use one of the allowed permissive or public-domain licenses listed
  in `09-licensing-and-sbom.md` §2. No copyleft, no non-commercial, no no-derivatives licenses.
  Build-time-only tools are exempt when their license puts no conditions on the output. The app's
  runtime platform is a documented exception (D-016).
- Why: Owner choice. It keeps the whole app cleanly compatible with MIT and leaves no question of
  rights. Alternative considered: allowing share-alike assets and LGPL code, rejected as adding
  obligations to track.

## D-015 — SBOM shipped in the app
- Date: 2026-11-23
- Status: Accepted
- Decision: A generated CycloneDX SBOM for code, a hand-maintained asset register, and a build-tools
  list live in `sbom/`, are checked in CI, ship inside the app, and are shown on an in-app
  About & Credits screen. Full details are in `09-licensing-and-sbom.md`.
- Why: Owner choice. Everyone can see what is used, where it came from, and under what license.

## D-016 — Runtime platform license exception
- Date: 2026-11-23
- Status: Accepted
- Decision: The app runtime is exempt from the permissive-only rule (D-014). For Electron, that covers
  Chromium and its bundled third-party components, including LGPL parts such as FFmpeg. The runtime
  ships unmodified with its own license files, which are listed in the SBOM and linked from the
  Credits screen. Each runtime spec must name its own exception, and any future port needs this
  exception reconfirmed for its runtime.
- Why: Owner approval. Without the exception, no modern web-based runtime could be used, and
  shipping the runtime unmodified with its license notices meets the LGPL's requirements.

## D-017 — Electron toolchain versions, pinned exactly
- Date: 2026-11-23
- Status: Accepted
- Decision: Electron 45.4.1, TypeScript 7.0.2, Vite 8.3.8, Vitest 5.1.1, electron-builder 26.18.0,
  @cyclonedx/cyclonedx-npm 7.0.1, @types/node 26.6.6, all pinned to exact versions with the lockfile
  committed. All of them are dev dependencies. There are no production npm dependencies so far.
  Details are in `runtimes/electron.md` §Stack.
- Why: These were the current releases at project start. Exact pins make builds reproducible and
  keep the SBOM stable. Each license was checked before adding it (all MIT or Apache-2.0).

## D-018 — Source tree layout, with logic isolation enforced by the compiler
- Date: 2026-11-23
- Status: Accepted
- Decision: Engine-neutral logic lives in `src/logic/`, presentation in `src/renderer/`, Electron
  processes in `src/main/`, and tests in `tests/`. `tsconfig.logic.json` compiles `src/logic` against
  the ECMAScript library only (no DOM, no Node types), so a platform import there fails the build.
  The full tree is documented in `runtimes/electron.md` §Source tree.
- Why: Spec 05 requires the logic layer to be portable. Enforcing that in the compiler is more
  reliable than relying on habit.

## D-019 — Electron process model and security settings
- Date: 2026-11-23
- Status: Accepted
- Decision: Sandboxed renderer (`contextIsolation`, `sandbox`, no `nodeIntegration`, no webview).
  Main and preload are compiled to CommonJS `.cjs`. A strict CSP allows only `'self'`. Navigation is
  blocked, and external links open in the system browser. There is no application menu, and the
  window opens maximized. Details are in `runtimes/electron.md` §Process model and §Native feel.
- Why: The app never needs remote content, so the tightest settings cost nothing.

## D-020 — SBOM generation and license gate tooling
- Date: 2026-11-23
- Status: Accepted
- Decision: `npm run licenses` (`scripts/check-licenses.mjs`) generates reproducible CycloneDX 1.6
  SBOMs for shipped code (`sbom/code.cdx.json`, with Electron added as the D-016 runtime component)
  and for all dependencies (`sbom/dev.cdx.json`). Both are committed. It enforces spec 09 §2 on
  shipped components and on the asset register, and lists development-only licenses that are
  outside the allowed list as build-only. The allowed list is mirrored in `scripts/license-policy.mjs`.
- Why: It implements D-015. Reproducible output keeps the committed SBOMs free of churn.

## D-021 — npm install scripts gated
- Date: 2026-11-23
- Status: Accepted
- Decision: The install script of `electron-winstaller` is denied in `package.json` `allowScripts`.
  Any new package that wants an install script needs an explicit decision.
- Why: That package is unused (we build NSIS installers, not Squirrel), and fewer install scripts
  means a smaller supply-chain risk.

## D-022 — Card ids, deck order, and seat numbering
- Date: 2026-11-23
- Status: Accepted
- Decision: Cards are two-character ids (rank char + suit char, e.g. `QS`, `TD`). The canonical deck
  order is C, D, S, H with 2 → A in each suit. Seats are 0 South (human), 1 West, 2 North, 3 East,
  in clockwise play order, and "left" is the next seat clockwise. See `10-core-logic.md`.
- Why: Compact, readable, easy to serialize, and the same ids name the theme's card-face files.

## D-023 — Mulberry32 random generator and Fisher–Yates shuffle
- Date: 2026-11-23
- Status: Accepted
- Decision: All randomness uses seeded Mulberry32, whose state is one 32-bit integer stored in the
  game state, and the shuffle is Fisher–Yates. Each AI player has its own generator. The exact
  algorithm and test vectors are in `10-core-logic.md` §3.
- Why: Deterministic replays (spec 05), a tiny serializable state, and easy to port exactly.

## D-024 — How the Hearts engine reads the rules
- Date: 2026-11-23
- Status: Accepted
- Decision: The `setup` phase lives in presentation, and the engine starts at `deal`. Scoring is
  entered automatically after trick 13, and a `continue` action moves on to the next hand or ends
  the game. Dealing always starts with West. A player holding only hearts and/or Q♠ on the first
  trick may play any of them, and the J♦ is not restricted on the first trick. `moon_shot_blocked`
  means one player took 13 of the 14 point cards and another took the last one. The full event
  table and order are in `06-hearts.md` §3–§4. The target score is an option (default 100).
- Why: These points were ambiguous in the original spec and had to be fixed to implement and test it.

## D-025 — Basic Hearts AI
- Date: 2026-11-23
- Status: Accepted (tuning expected later)
- Decision: A heuristic computer player that scores every legal card and then makes a skill roll:
  below `skill` it plays the best card, otherwise the 2nd-best (50%) or a random legal card. Memory
  (card tracking) is rolled against skill for each decision. Moon blocking needs skill ≥ 0.5, and a
  moon attempt needs a strong hand and a roll below `risk × skill`. All heuristics are in
  `06-hearts.md` §5.
- Why: It is simple and deterministic, the difference between difficulty levels shows up clearly
  in simulations, and every rule can be described in engine-neutral terms for porting.

## D-026 — GitHub repository and commit identity
- Date: 2026-11-23
- Status: Accepted (answers Q2; completes D-007 and D-012). The appId part is superseded by D-034.
- Decision: The public repository is https://github.com/richarddlarson/freekards, with remote
  `origin` and branch `main`. Commits use the owner's GitHub no-reply address
  (`49679068+richarddlarson@users.noreply.github.com`), set in the repo's git config, so no personal
  email appears in public history. The earliest commits were rewritten to that address before the
  first push. The electron-builder appId is `io.github.richarddlarson.freekards`, following the
  reverse-domain form of the owner's GitHub Pages domain. It must not change after the first public
  release, because Windows uses it to recognize upgrades.
- Why: Owner choices. The public history should not expose a personal email.

## D-027 — Card art: generated deck now, public-domain court art later
- Date: 2026-11-23
- Status: Accepted (answers Q18)
- Decision: Classic Casino card faces are generated by an in-repo script, with original simplified
  court cards. Later the court cards are redrawn from 19th-century court cards that are public domain
  because of their age. Details are in `07-themes.md`. Sources evaluated and rejected are in
  `09-licensing-and-sbom.md` §7.
- Why: No existing SVG deck met the "no question about rights" bar together with the classic look.
  Generating the deck avoids any rights question and doesn't hold up gameplay work.

## D-028 — Display targets and resolution scaling
- Date: 2026-11-23
- Status: Accepted (answers Q14)
- Decision: The primary device is a Surface Pro 9 (ARM): 2880×1920, 3:2, 200% Windows scaling.
  Supported screens range from 1920×1080 to 3840×2160, with aspect ratios from 16:9 to 3:2.
  Layout uses a 1920×1280 reference table, scaled uniformly; on wider screens the table surface fills
  the extra width. Details are in `11-display-and-layout.md`.
- Why: Owner-specified device and range.

## D-029 — Landscape only
- Date: 2026-11-23
- Status: Accepted
- Decision: There is no portrait layout. In portrait the table scales down to fit the width and stays playable.
- Why: Owner choice. A four-player table fits landscape naturally, and one layout halves design and testing work.

## D-030 — First character roster
- Date: 2026-11-24
- Status: Accepted
- Decision: The first roster has six original human characters, three male and three female, each a
  comic personality: Gus "Grumbles" Pettigrew, Dolores "Dot" Finchley, Chad "Coach" Brightwater,
  Prof. Marguerite Quill, Bernadette "Bernie" Kowalski, and Reginald "Reggie" Fairweather III. Each
  has a bio, art brief, voice brief, numeric traits, and 36–49 Hearts and general lines. The `kind`
  field is reserved for future non-human characters. Tone rules and the trigger system are in
  `08-characters.md`.
- Why: Owner request. Six is enough variety for 3-opponent games, and the main player will suggest
  future additions.

## D-031 — Canonical content data lives in spec/content
- Date: 2026-11-24
- Status: Accepted
- Decision: Engine-neutral content data files (character profiles and dialogue now; later perhaps
  game tables or layout data) live in `spec/content/` as the single canonical copy. Runtimes load
  them directly and never copy them. They are covered by the asset register, and the license check
  scans `spec/content/` as well as `assets/`. Binary assets (art, audio) stay in `assets/`.
- Why: The spec must be enough to rebuild the app. Dialogue is part of the design, so it belongs in
  the spec. Keeping one copy avoids drift.

## D-032 — Linux target: Linux Mint and other Debian/Ubuntu derivatives
- Date: 2026-11-24
- Status: Accepted (answers Q4)
- Decision: The main Linux target is Linux Mint, and with it other Debian and Ubuntu derivatives.
  The **.deb** package is the primary Linux installer. The AppImage is still built, as a portable
  no-install option. Flatpak and Snap are not built.
- Why: Owner choice. A .deb installs by double-click in Mint's package installer.

## D-033 — Product name "FreeKards" kept, with trademark precautions
- Date: 2026-11-24
- Status: Accepted (answers Q15)
- Decision: The product name is **FreeKards**, and the project owns the domain **freekards.org**
  for a future website. A name search on 2026-11-24 found no existing "FreeKards" product or
  trademark. It did find **KARDS** (US Reg. No. 5987037, 1939 Games ehf.), a live stylized mark for a
  WWII digital card game. To stay clearly distinct:
  1. Always write the name as one word, "FreeKards", in its own lettering. Never imitate the KARDS
     logo or typography.
  2. No war or military theme, art, or wording anywhere in the product.
  3. Be prepared to rename if asked. D-034 makes a rename cheap.
- Why: Owner choice after reviewing the search. The risk was judged low: "Kards" is a respelling of
  the generic word "cards", and the products, audiences, and business models are very different.
  This is not legal advice; the owner may check the USPTO directly or consult an attorney.

## D-034 — Internal identity separate from the brand
- Date: 2026-11-24
- Status: Accepted (replaces the appId in D-026). The `.deb` package name is amended by D-043.
- Decision: Everything the operating system uses to recognize the app uses a permanent,
  brand-free identity based on the internal codename **`cardtable`**. These values must never change:
  | Identifier | Value | Used for |
  |------------|-------|----------|
  | App ID (Windows AppUserModelID) | `io.github.richarddlarson.cardtable` | Taskbar grouping, shortcuts, notifications |
  | Windows installer GUID | `603b3361-eb1a-4e18-9d18-ef44b2392b21` | Uninstall registry key, upgrade-in-place detection |
  | User data folder name | `cardtable` (inside the OS app-data folder) | Settings, saves, statistics |
  | Package name | `cardtable` | npm package, `.deb` package (upgrades on Linux) |
  The brand "FreeKards" appears only in display-only places that can change freely: product name,
  window title, shortcut names, installer file names, `.exe` name, the Linux command name
  (`freekards`), and in-app text.
- Why: Owner request. A future rename must not break upgrades or lose the player's saved data.
  "cardtable" is never shown to users.

## D-035 — First playable Hearts table
- Date: 2026-11-24
- Status: Accepted
- Decision: Build the first playable version: main menu, Hearts setup screen, and the full Hearts
  table (deal, pass, play, collect, score, hand results, game over, pause), with the generated
  Classic Casino deck, placeholder portraits, toasts, and speech bubbles driven by the dialogue
  director. No audio yet. Screens, layout numbers, timings, and interaction are in
  `12-screens-and-table.md`. Notable choices: **a single tap plays a legal card** (illegal cards are
  dimmed and shake if tapped); **trick cards are shown upright**; dialogs sit below center so speech
  bubbles never cover them.
- Why: It proves every shared system except audio, so it can go in front of the main player early.
  Single tap matches the original game and is the simplest touch gesture. Upright trick cards are
  easiest to read.

## D-036 — Engine-neutral presentation logic: layout math and dialogue director
- Date: 2026-11-24
- Status: Accepted
- Decision: Two pieces of presentation logic live in the engine-neutral logic layer (no DOM), so
  every runtime shares them and they are unit-tested:
  1. `layout` (`src/logic/layout/table.ts`): viewport fitting, every table position and
     hand placement, and the timing table.
  2. `dialogue` (`src/logic/dialogue/`): character types, the dialogue director (speaker choice,
     cooldown, queueing, repeat avoidance, bubble duration), and the mapping from Hearts events to
     triggers.
  The director takes time as a number of milliseconds and uses its own seeded generator, so it is
  deterministic. Speaker choice rolls the highest-weight candidate group first, then lower ones.
- Why: These rules are part of how the game feels, so a port must reproduce them exactly. Keeping
  them as pure logic makes that a copy rather than a re-design.

## D-037 — Development screenshot tool
- Date: 2026-11-24
- Status: Accepted
- Decision: `scripts/capture.cjs` renders any page (including the app with a demo hash such as
  `#hearts&seed=3&autoplay&speed=4`) in an **offscreen** Electron window at 60 fps and saves PNG
  screenshots at one or more times. The AI assistant uses it to check art and layout visually at the
  supported resolutions before showing work to the owner.
- Why: Visual changes need to be seen, not assumed. Hidden (non-offscreen) windows throttle frames,
  which stalls animations, so offscreen rendering is required.

## D-038 — Audio system
- Date: 2026-11-24
- Status: Accepted
- Decision: Three channels (Music 0.45, Effects 0.80, Voices 1.00 by default) plus Mute all. Slider
  position maps to gain as position squared. There are named sound cues with random variation, and a
  shuffled background playlist that crossfades over 3 s, plays continuously across screens, and
  pauses while the app is hidden. Cue-to-file mappings and the track list live in
  `spec/content/audio.json`. A **Sound** panel is reachable from the main menu and the in-game pause
  menu, and changes apply live and persist. Full design is in `13-audio.md`.
- Why: Owner request ("start with sound effects and music"). Data-driven cues keep the engine
  neutral, so a port only needs a player for named cues.

## D-039 — Audio sources: Kenney Casino Audio (effects) and FreePD (music)
- Date: 2026-11-24
- Status: Accepted. Default playlist chosen 2026-11-24 (see `13-audio.md` §3); the owner may swap tracks.
- Decision: Sound effects come from Kenney "Casino Audio" (CC0), downloaded manually by the owner,
  because the download page asks visitors whether they'd like to donate and that should not be
  scripted around. Music comes from FreePD's CC0 catalog: FreePD's license statement was verified on
  the Wayback Machine's 2024-06-01 copy of freepd.com. Because the site closed in 2025, each track is
  fetched from the Wayback copy of its original freepd.com URL, and that URL, the composer (from the
  file's tags), and the SHA-256 are recorded in the asset register. Files ship byte-for-byte as
  published. Rejected: Kevin MacLeod tracks from incompetech (licenses vary by track, some tracks are
  registered with content-claim services, and attribution is required), and the anonymous archive.org
  FreePD mirror as a download source (no provenance of its own).
- Why: CC0 with documented provenance meets the "no question" rights bar (D-014).

## D-040 — CI workflow: check job plus native installer matrix
- Date: 2026-11-24
- Status: Accepted
- Decision: One GitHub Actions workflow (`.github/workflows/build.yml`) runs on every push, PR, `v*` tag,
  and manual dispatch. A `check` job runs the license gate and SBOM drift check, then the tests and
  build. A `build` matrix then produces installers on **native** runners for Windows x64/arm64 (NSIS)
  and Linux x64/arm64 (deb + AppImage), uploaded as artifacts `freekards-<os>-<arch>` and kept for
  14 days. Permissions default to read-only, and superseded runs are cancelled. Full design is in
  `runtimes/electron.md` §CI. **Linux artifact names amended by D-057; triggers amended by D-059.**
- Why: Native runners give real ARM64 builds (especially Windows on ARM, for the Surface) without
  cross-compiling. Every push yields testable installers.

## D-041 — Releases are drafts created from version tags
- Date: 2026-11-24
- Status: Accepted
- Decision: Pushing a tag `vX.Y.Z` (matching `package.json` version) makes CI create a **draft** GitHub
  Release with all installers, `sbom/*.json`, and `LICENSE` attached. A person reviews and publishes it.
  Nothing is ever published automatically.
- Why: Keeps a human check before anything reaches users, while making the release itself one click.
  **Amended by D-069** (pre-release flag for 0.x, tag/version check, download guide, release steps under D-059).

## D-042 — CI actions pinned by SHA and listed in the build-tools SBOM
- Date: 2026-11-24
- Status: Accepted
- Decision: Only GitHub's own MIT-licensed actions are used, each pinned to a full commit SHA with a
  version comment and recorded in `sbom/build-tools.json` (scope `build`). The release step uses the
  preinstalled `gh` CLI rather than a third-party action. The SBOM drift check runs straight after
  `npm ci`, because Vite/Vitest caches in `node_modules` make npm's hidden lockfile stale.
- Why: SHA pinning protects against tag hijacking. Listing the actions keeps the "everything we use"
  promise of D-015. Running the check early keeps the committed dev SBOM reproducible.

## D-043 — The .deb package name shows the brand
- Date: 2026-11-24
- Status: Accepted (amends D-034 for Linux packages only)
- Decision: The Debian package is named **`freekards`**, not `cardtable`, because Linux Mint's
  installer shows the package name to the user ("freekards 0.1.0 is now installed"). Upgrade
  safety across renames comes from Debian's own mechanism instead: a renamed package declares
  `Replaces` and `Conflicts` on every earlier package name, so installing it cleanly removes the old
  one. The current package declares `Replaces: cardtable` and `Conflicts: cardtable`, which covers
  test installs of the pre-release `cardtable` package. Everything else in D-034 is unchanged: the
  app ID, Windows installer GUID, user-data folder (`cardtable`), and npm package name stay
  brand-free and permanent.
- Why: Owner request. Users should see "FreeKards", and Debian already has a standard way to move
  installs from one package name to another.

## D-044 — Music track chooser
- Date: 2026-11-24
- Status: Accepted
- Decision: The Sound panel gets a **Music track** drop-down: "Shuffle all tracks" (default) or one
  specific track, which plays immediately (crossfade) and repeats. The choice is remembered. Details
  are in `13-audio.md` §3.
- Why: Owner request: let the player change which track is playing at any time. Repeating a chosen
  track matches what a player expects after deliberately picking it.

## D-045 — All 10 music tracks, re-encoded to Opus 64 kbps
- Date: 2026-11-24
- Status: Accepted (replaces the "byte-for-byte MP3" part of D-039)
- Decision: Ship all 10 FreePD candidate tracks, re-encoded to Opus (Ogg) at 64 kbps VBR, 48 kHz
  stereo: about 16 MB in total, compared with 26 MB for the earlier 5 MP3s. `scripts/build-music.mjs`
  rebuilds them reproducibly. For each track in `spec/content/audio.json` it fetches the original
  from its recorded Wayback URL (cached in the git-ignored `.cache/music-src/`), verifies the
  recorded SHA-256, and encodes deterministically with ffmpeg and libopus. Originals are not
  committed. CC0 allows modification, so re-encoding raises no rights question. FFmpeg is a
  build-only tool (spec 09 §2) and is listed in `sbom/build-tools.json`.
- Why: Owner request: more choice in the track picker at a smaller download size. Opus at 64 kbps
  is close to the original quality for background music and plays natively in every target runtime.

## D-046 — SBOMs are generated from the lockfile
- Date: 2026-11-24
- Status: Accepted (refines D-020 and D-042)
- Decision: `scripts/check-licenses.mjs` runs cyclonedx-npm with `--package-lock-only`, so
  `sbom/code.cdx.json` and `sbom/dev.cdx.json` depend only on `package-lock.json`.
- Why: Generating from `node_modules` was non-deterministic. Builds and tests leave npm's hidden
  lockfile stale, which drops package hashes, so a locally committed SBOM differed from CI's fresh
  one and the first CI run on `main` failed its drift check. Reading the lockfile is reproducible
  everywhere and includes every locked package, including optional platform-specific ones.

## D-047 — Voice engine: Piper, with a clean voice-model shortlist
- Date: 2026-11-24
- Status: Accepted (answers Q17; per-character voice picks pending)
- Decision: Character voice clips are generated with **Piper** (`piper-tts` 1.8.0, GPL-3.0-or-later,
  a build-only tool that bundles espeak-ng, also GPL). Voice models come from `rhasspy/piper-voices`
  (model files MIT). A voice is eligible only if **its training data and every model it was
  fine-tuned from** are public domain, CC0, or CC-BY:
  | Voice | Data (license) | Trained from |
  |-------|----------------|--------------|
  | en_US-kristin-medium (F) | LibriVox (public domain) | scratch |
  | en_US-norman-medium (M) | LibriVox (public domain) | scratch |
  | en_US-john-medium (M) | LibriVox (public domain) | kristin |
  | en_GB-cori-high (F) | LibriVox (public domain) | scratch |
  | en_US-ljspeech-high (F) | LJ Speech (public domain) | scratch |
  | en_US-hifi_tts_92-medium (F) | Hi-Fi TTS reader 92 (CC BY 4.0, NVIDIA; LibriVox source) | scratch |
  | en_US-kathleen-medium (F) | CC0 | hifi_tts_92 |
  | en_US-joe-medium, en_US-mike-medium (M) | CC0 | rdh (nl_BE, CC0) |
  | en_GB-vctk-medium (109 speakers) | VCTK 0.92 (CC BY 4.0) | hifi_tts_92 |
  | en_GB-alba-medium (F), en_GB-aru-medium (12 speakers) | CC BY 4.0 | hifi_tts_92 |
  Ineligible: libritts / libritts_r (fine-tuned from lessac); lessac (Blizzard 2013 research
  license); ryan, hfc_male/female, semaine, l2arctic (non-commercial terms); northern_english_male,
  southern_english_female (CC-BY-SA); bryce (fine-tuned from an unreleased voice of unknown data);
  alan, amy, danny, kusal, arctic, jenny_dioco (license "see URL", not verified).
  When a CC-BY voice is used, its dataset credit goes in the asset register and on the Credits screen.
  **Text rule for TTS:** lines are sent to the engine with ALL-CAPS words lowered to normal case
  (espeak-ng can spell all-caps words letter by letter). The on-screen bubble text is unchanged.
- Why: Piper runs offline, produces good quality, and has per-voice model cards that make licensing
  verifiable. Checking the whole fine-tuning chain is needed because a clean dataset on top of a
  restricted base model is not clean.

## D-048 — Voice clip pipeline and in-game voice playback
- Date: 2026-11-24
- Status: Accepted
- Decision: `scripts/build-voices.py` synthesizes every line of every character that has a
  `voice.tts` block. It uses Piper 1.8.0 (installed automatically into the git-ignored
  `.cache/piper-env`) and voice models from `rhasspy/piper-voices` at pinned revision
  `e5349433ed883a32f893a434dc43a6c66b95ef7c`, each verified by MD5. Leading and trailing silence is
  trimmed, and clips are encoded to Opus 32 kbps mono at `assets/voices/<characterId>/<lineId>.opus`.
  `assets/voices/manifest.json` records a hash of text plus voice settings per line, so only changed
  lines are regenerated and clips for deleted lines are removed. Piper's synthesis is stochastic, so
  regenerated clips sound the same but are not byte-identical; the committed clips are canonical. In
  game, the opponents' clips are decoded when the table opens. A comment plays its clip on the Voices
  channel, music is ducked to 50% while it plays, and the bubble lasts max(2.5 s, clip + 0.6 s).
  Tapping the bubble stops the clip.
- Why: Owner request to add speaking. Pre-generated clips (D-005) give consistent voices offline,
  and incremental builds make editing dialogue cheap.

## D-049 — Local player profiles with a "Who's playing?" picker
- Date: 2026-11-24
- Status: Accepted
- Decision: Several local profiles per device, with no passwords. First launch asks for a name;
  two or more profiles bring up the "Who's playing?" picker at launch; the main menu shows the
  active player with **My stats** and **Switch player**. Hearts preferences move into the profile.
  Details are in `15-profiles-and-coins.md`.
- Why: Owner choice (R-001). A shared family tablet needs per-person stats and coins with no friction.

## D-050 — KardCoin economy (first version)
- Date: 2026-11-24
- Status: Accepted
- Decision: 500 welcome coins. A finished Hearts game pays by place, 100 / 40 / 15 / 5, multiplied by
  difficulty (Easy 1×, Medium 1.5×, Hard 2×) and rounded, plus 25 per moon the player shot. Abandoned
  games pay nothing. Play money only.
- Why: Owner choices. Everyone earns a little, winning earns most, and harder games are worth more.

## D-051 — Profiles stored as a JSON document through the runtime
- Date: 2026-11-24
- Status: Accepted
- Decision: Profiles are one JSON document. In Electron, the main process stores named documents at
  `<userData>/data/<name>.json` (the userData folder is `cardtable`, D-034). Names are limited to
  `[a-z0-9-]`, writes go to a temp file and are then renamed, the previous version is kept as
  `.bak`, and a damaged main file falls back to the backup. The preload exposes only
  `freekards.store.read/write`. Without the bridge (browser preview or the screenshot tool), the
  renderer falls back to localStorage.
- Why: Player progress is the most valuable data in the app, so it should survive crashes, be easy
  to back up as a plain file, and stay outside browser storage.

## D-052 — The currency is named "KardCoins"
- Date: 2026-11-24
- Status: Accepted
- Decision: The in-game currency is "KardCoins" ("KardCoin" singular). It is shown with an original
  drawn gold coin marked "K".
- Why: Owner's suggested name. A 2026-11-24 search found no existing product or trademark named
  KardCoins. The KARDS game (D-033) calls its currency "Diamonds", so there is no overlap. Not legal
  advice.

## D-053 — A per-player Settings panel
- Date: 2026-11-24
- Status: Accepted
- Decision: Add a **Settings** panel, opened from the main menu footer and from the in-game ☰ menu.
  Settings belong to the active profile, apply at once, and are saved immediately. Sound stays a
  separate device-wide panel. Details in `16-settings.md`.
- Why: Play-testing feedback (R-005): different players want different things, and more settings
  are coming. Being able to change them mid-game lets a player fix a problem the moment they notice it.

## D-054 — Card order setting: low cards on the left or on the right
- Date: 2026-11-24
- Status: Accepted (suit rule amended by D-064: suits never reverse)
- Decision: The player's hand can show low cards on the left (default, as before) or on the right.
  Reversal flips ranks within each suit. The ♣ ♦ ♠ ♥ suit groups stay in place because Hearts doesn't
  rank suits. A future game that ranks suits reverses the suit order as well.
- Why: Play-testing request (R-005). Owner's rule: reverse the suits too only "if there's an
  inherent order to the suits". Hearts has none; the order only alternates colors (spec 10).

## D-055 — Card response setting and drag to play
- Date: 2026-11-24
- Status: Accepted
- Decision: Three levels for how the player's own cards react: **Standard** (as before: tap counts
  on release, 280 ms flight), **Quick** (a card lifts the moment it is pressed, and flights are
  about twice as fast), and **Instant** (a card plays on press, with an 80 ms flight). Drag to play is
  added in Standard and Quick: a legal card follows the finger and plays if released at least half a
  card height above the hand. Default Standard. Exact values are in `16-settings.md` §3.
- Why: Play-testing feedback (R-005) that tapping or dragging a card felt laggy. Before this, a card
  reacted only when the finger lifted, and a drag did nothing until release, which reads as lag on
  touch. The owner found the old behavior fine, so it stays the default and the faster ones are
  choices.

## D-056 — Game speed setting
- Date: 2026-11-24
- Status: Accepted
- Decision: **Relaxed / Normal / Fast** multiplies the computer players' thinking time and the
  completed-trick pause by 1.5 / 1 / 0.5. Default Normal. Animations are unchanged.
- Why: Same play-testing feedback (R-005) that the game felt "a little laggy" overall. Owner chose to
  add it now rather than defer it.

## D-057 — One CI artifact per installer type
- Date: 2026-11-24
- Status: Accepted
- Decision: Linux CI jobs upload the `.deb` and the AppImage as separate artifacts,
  `freekards-linux-<arch>-deb` and `freekards-linux-<arch>-appimage`. Windows stays
  `freekards-win-<arch>`. Each Linux arch is still built once, with both targets in one run. The
  draft-release job is unchanged: it merges all artifacts.
- Why: Owner request. A tester downloads only the package they need (each is about 120–145 MB)
  instead of both.

## D-058 — Esc opens and closes the pause menu
- Date: 2026-11-24
- Status: Accepted
- Decision: On the Hearts table, Esc opens the pause menu like ☰. Pressing it again closes the
  topmost panel: Sound or Settings first, then the pause menu itself (resuming play). It is ignored
  on the Hand results and Game over dialogs. Details in `12-screens-and-table.md` §4.
- Why: Owner request while play-testing: players with a keyboard expect Esc to pause. Having it
  also back out of panels follows the usual desktop convention.

## D-059 — One pull request per working session
- Date: 2026-11-24
- Status: Accepted
- Decision: Each working session's changes go on a `session/YYYY-MM-DD-<topic>` branch. It is
  pushed only when the owner asks, and becomes one pull request that the owner merges with a merge
  commit. Nobody pushes directly to `main`. CI runs on pull requests, pushes to `main`, `v*` tags,
  and manual dispatch; it no longer runs on every branch push. Steps in `04-process.md` §Git.
- Why: Owner request: "It would probably be best to capture each session of changes into a PR and
  then submit and merge that PR when we're ready, rather than automatically pushing to main with
  each change. That provides a better overall control of the changes and also gives us a better
  history to work with over time." Merge commits keep each decision's commit visible. Dropping the
  branch-push trigger avoids building the same commit twice (push and PR).

## D-060 — Fira Sans for the interface, jumbo outlined indices on the cards
- Date: 2026-11-24
- Status: Accepted
- Decision: The interface font is **Fira Sans** (Medium for normal text, Bold for bold), bundled
  with the app instead of relying on installed fonts. The Classic Casino card faces get a **jumbo
  corner index**: the rank's capital height is 60 of the card's 350 units (about 17%), set in
  **Fira Sans Condensed Bold**, with a 40-unit suit symbol under it, in a column at the card's left
  edge. "10" is set tight and narrowed slightly to keep the column slim. The card generator converts
  all lettering to vector outlines (opentype.js), so the faces need no font at run time. To clear
  the bigger indices, the pips move toward the middle, the court pictures shrink to 80%, and the
  A♠ ring gets smaller. Both fonts are OFL-1.1 and are listed in the asset register. Details in
  `07-themes.md`.
- Why: Owner request after his wife's play-testing: a clearer, heavier font that is easier to read
  (R-006). The owner and his wife chose Fira from an audition of four OFL fonts against the old
  look. The old font, DejaVu Serif, is not installed on Windows, so Windows showed Georgia instead.
  Index size and weight were measured from a photo the owner supplied of an older commercial Hearts
  game. Only the proportions were taken from it, as the owner directed.

## D-061 — Bigger cards for the player's hand and the trick
- Date: 2026-11-24
- Status: Accepted
- Decision: A full-size card is **183 × 256** logical units (its height is 20% of the reference
  table height), up from 150 × 210. The player's hand and the trick use full-size cards. Trick
  cards were 0.9 scale; they are now 1, and the trick slots move out to ±195 / ±140 so the cards
  don't overlap. Opponents' face-down fans keep their old size (scale 0.45 of the new card).
  The hand fans tighter: spacing is 60–80 instead of 40–86, which always leaves the corner index
  visible. Details in `12-screens-and-table.md` §2.
- Why: Owner request after his wife's play-testing: the cards were too small (R-006). The owner
  chose to enlarge only her own cards and the trick. Card height = 20% of the table and full-size
  trick cards follow the proportions of the reference photo (D-060).

## D-062 — Card decks: a per-player choice, starting with Classic and Rounded
- Date: 2026-11-25
- Status: Accepted
- Decision: A theme provides one or more **card decks**. A deck is a full set of 52 faces plus a
  back, and decks can differ in index font, colors, and (later) artwork. Each player picks a deck in
  Settings (**Card deck**, spec 16 §5). The choice is saved in their profile and applies at once,
  even mid-game. Classic Casino ships two decks:
  - **Classic** (default): the existing deck. Fira Sans Condensed Bold indices, red backs.
  - **Rounded**: Nunito ExtraBold indices (OFL-1.1), blue backs. It has the same layout, pips, and
    court pictures as Classic.

  Files live in `assets/themes/<theme>/decks/<deck>/faces/{rank}{suit}.svg` and `…/<deck>/back.svg`,
  all written by the card generator from one deck table. The old per-theme `cards/backs/red.svg`
  and `blue.svg` became the two decks' backs, so a back is no longer chosen separately. Nunito is
  only published as a variable font, so a static ExtraBold instance was cut with fontTools and
  committed; the asset register records how. Details in `07-themes.md` §Card decks.
- Why: Owner request after his wife's play-testing: the card font still felt too sharp, and she
  wanted a more rounded look. The owner proposed decks as a setting so each player can choose, which
  also sets up more personalization later. The owner and his wife picked Nunito ExtraBold from an
  audition of six rounded OFL fonts drawn by the real card generator. The interface font is unchanged
  (Fira Sans, D-060).

## D-063 — Run local builds from a desktop menu entry
- Date: 2026-11-25
- Status: Accepted
- Decision: On a Linux development machine, `scripts/install-local-launcher.sh` adds a
  **FreeKards (local build)** entry to the desktop menu. It runs `scripts/run-local.sh`, which builds
  whatever branch is checked out (`npm run build`, with nvm loaded) and starts it with the repo's
  Electron. It shows a desktop notification naming the branch and commit, and another if the build
  fails; the build output goes to `.cache/run-local.log`. A local build uses the same player data
  as an installed FreeKards (`~/.config/cardtable`). Because only one copy can run at a time, the
  launcher stops with a notice if the installed app is open. Details in `runtimes/electron.md`
  §Running a local build.
- Why: Owner request: an easy way to run each new version on the Linux Mint development machine
  without reinstalling a `.deb` every time. Sharing the data folder keeps his and his wife's
  profiles and settings in both.

## D-064 — Card order never reverses the suits
- Date: 2026-11-25
- Status: Accepted (amends D-054)
- Decision: "Low cards on the right" only reverses the ranks within each suit. The suit groups
  always stay in the default left-to-right order, in every game, including future games that rank
  suits. This drops D-054's rule that such games would reverse the suit order too. Hearts is
  unchanged: it never reversed suits.
- Why: Owner, passing on his wife's play-testing: "she loves the "low cards on the right" option we
  added, but my assumption that we needed to also reverse the suits was incorrect. We need to keep
  the suits in the same order they are on the default "low cards on the left"."

## D-065 — Face-up hands show hearts, spades, diamonds, clubs
- Date: 2026-11-25
- Status: Accepted (replaces the C, D, S, H display sort that spec 10 §1 described; the deck order of D-022 is unchanged)
- Decision: The player's face-up hand is grouped by suit in the order ♥ ♠ ♦ ♣, left to right, in
  both Card order choices (only the ranks within a suit flip, D-064). The colors still alternate. The
  canonical deck order (C, D, S, H) used for dealing is unchanged, so seeded games deal the same
  cards. The order is fixed for now; a per-player suit-order setting may come later.
- Why: Owner, passing on his wife's play-testing: there is no official suit order for trick-taking
  games, and she wants "this order (left to right): hearts, spades, diamonds, clubs. This may be
  specific to Hearts since hearts and spades are important. For now let's just make that the default
  order when showing a hand face-up on the screen. Later we may add a user-setting to allow the user
  to choose which suit-order they prefer, but not yet."

## D-066 — About & Credits screen
- Date: 2026-11-25
- Status: Accepted (implements spec 09 §5)
- Decision: An **About** button on the main menu (bottom row: Sound, Settings, About, Quit) opens
  the About & Credits screen. Its header shows "FreeKards", the version, a one-line description with
  "MIT License", and a link to the GitHub repository. Two tabs follow. **Credits** lists the shipped
  software (the runtime, with buttons that open its own license notices) and then every entry in the
  asset register, grouped as Music, Character voices, Sound effects, Fonts, Artwork, and Game
  content. Each entry shows its title, author, license, attribution text, and source link.
  **Licenses** shows the full text of every license in use: MIT (FreeKards), CC BY 4.0, CC0 1.0, and
  each font's own OFL.txt. All of this is bundled into the app at build time, so it works offline. The
  Creative Commons legal texts are stored in `assets/licenses/`, unmodified from creativecommons.org,
  which dedicates them to the public domain under CC0.
- Why: Spec 09 §5 requires it, and several voices are CC BY 4.0, whose attribution should be visible
  to players. It was a prerequisite for the first public release (D-069).

## D-067 — App icon: three fanned cards on the felt
- Date: 2026-11-25
- Status: Accepted
- Decision: The app icon is three fanned playing cards on a rounded-square green felt tile with a gold
  rim: the blue (Rounded) and red (Classic) deck backs behind, tilted 18° each way, and a white card
  in front with a large red heart. It is original geometry drawn by `scripts/generate-icon.mjs`,
  using the card generator's suit shapes and the Classic Casino palette. Full geometry is in spec 07
  §App icon. The same image is used on every platform, and electron-builder derives the Windows
  `.ico` and the Linux icon sizes from one 1024×1024 PNG.
- Why: Owner's choice from four drafts (fanned cards, a tilted ace of hearts, the four suits on a
  disc, a casino chip with a heart), compared at 256 px and at 64 to 16 px on light and dark
  backgrounds. The fan says "card games" rather than only Hearts, stays readable at 16 px, and
  avoids a gambling look.

## D-068 — Windows installers stay unsigned for now
- Date: 2026-11-25
- Status: Accepted (answers Q3 for the first release; the signing route is still open, see Q3)
- Decision: The first releases ship unsigned Windows installers. The release notes and README tell
  Windows users how to get past the SmartScreen warning (More info → Run anyway).
- Options researched on 2026-11-25 (Microsoft Learn "Code signing options for Windows app developers",
  updated 2026-11-10; signpath.org/terms.html):
  - **Signing an .exe no longer avoids the warning on its own.** Since 2024, OV and EV certificates
    and Azure Artifact Signing all start with no SmartScreen reputation. The warning fades as a
    consistently signed publisher builds download reputation, with no published threshold.
  - **Microsoft Store (MSIX):** free for individuals (ID and selfie check). The Store signs the
    package, installs it with no SmartScreen warning, updates it automatically, and supports ARM64.
    It needs a Store listing (description, screenshots, age rating, privacy policy) and an MSIX build
    target. A Store install keeps its data apart from a GitHub-installed copy.
  - **Azure Artifact Signing** (formerly Trusted Signing): about $9.99/month on a paid Azure
    subscription. Individuals must be in the US or Canada. The publisher shown is the person's legal
    name. It signs in CI with no hardware token.
  - **SignPath Foundation:** free for OSS. The project must already be released and have "a certain
    verifiable reputation", and applications are sometimes rejected. "SignPath Foundation" is shown as
    publisher. Every release needs manual approval, the team needs MFA, and the home page needs a
    "Code signing policy" section.
  - **Certum Open Source** certificate: low cost, but the key lives on a smart card or the SimplySign
    cloud, which is awkward for CI.
- Why: Owner's choice: release now and decide on signing later. Signing alone would not remove the
  warning for a new publisher anyway, and SignPath requires an existing public release.

## D-069 — First release: v0.1.0, as a pre-release
- Date: 2026-11-25
- Status: Accepted (extends D-041; release steps updated for D-059)
- Decision: The first release is **v0.1.0**, containing Hearts and everything built so far, plus
  the app icon (D-067) and the About & Credits screen (D-066), which were required before release.
  Every `0.x` release is marked as a **pre-release** on GitHub; from `1.0.0` on, releases are normal.
  The CI release job checks that the tag matches the `package.json` version and prepends a
  download guide (`.github/release-header.md`: which file for which computer, plus the SmartScreen
  note) to GitHub's generated notes. The version bump goes through the session pull request like
  any other change (D-059). After the owner merges, the merge commit on `main` is tagged.
- Why: Owner's choice. A pre-release tells visitors the game is still being play-tested. The tag
  check stops an installer from carrying the wrong version number.

## D-070 — Spades rules (first version)
- Date: 2026-11-25
- Status: Accepted (made by the assistant while the owner was away, at his request; approved by the owner after play-testing, 2026-11-25)
- Decision: Partnership Spades as in spec 17: the player and North against West and East, spades
  always trump and not led until broken, bids 0 (Nil) to 13 taken clockwise from the dealer's left,
  10 per bid trick when made, −10 per bid trick when set, +1 per overtrick, every 10 bags −100, Nil
  ±100 with the Nil bidder's tricks counting as bags rather than toward the partner's bid. Game to
  **300** (default) or 500, and a team at −200 or below ends the game. South deals hand 1, so the
  player sees the other three bids before her first bid. No blind Nil and no minimum team bid in this
  version.
- Why: The owner asked for Spades next ("make any decisions on it that you would ask me"). These
  are the most widely played partnership rules (as described on pagat.com and in common apps),
  kept simple for a first version. 300 is the default because a 500-point game between Medium
  players takes about 14 hands, twice a typical Hearts game (D-071). This answers the Spades part of
  Q8 for now.

## D-071 — Spades computer players
- Date: 2026-11-25
- Status: Accepted (tuning expected)
- Decision: The Spades AI estimates tricks from high cards, spade length, and ruffing chances, then
  bids that estimate **minus 0.5** (plus skill noise), and bids Nil on weak hands with no
  dangerous cards depending on its risk trait. In play it scores each legal card with a fixed
  priority list: protect its own Nil, cover its partner's Nil, try to break an opponent's Nil, then
  win tricks while its team (or a chance to set the opponents) needs them and duck once the contract
  is made. It uses the same skill roll and "memory" model as Hearts. Full rules and the measured
  results are in spec 17 §7.
- Why: The same proven structure as the Hearts AI (D-025) keeps difficulty consistent across games.
  The −0.5 hedge was chosen by simulation: it raised Hard-skill contracts made from 74% to 91% and
  shortened games, while larger hedges caused more bag penalties.

## D-073 — Spades statistics and KardCoins
- Date: 2026-11-25
- Status: Accepted (approved by the owner, 2026-11-25)
- Decision: Each profile also keeps Spades statistics (spec 15 §2) and Spades preferences
  (difficulty, game length, and the partner and opponents, or Random). A finished Spades game pays
  **80 KardCoins for a win or 10 for a loss**, × the difficulty multiplier (Easy 1, Medium 1.5,
  Hard 2), plus **+25 for each Nil the player made** (not multiplied). The history reason reads, for
  example, "Spades: won (Medium) + 1 Nil". Profiles saved before Spades existed get empty Spades
  statistics and default preferences when loaded.
- Why: The Hearts table pays 40 coins per game on average at Easy (100/40/15/5 for the four places).
  A Spades game is won or lost by a team, so about half the time, and 80/10 gives a similar average
  (45) while still rewarding the win. The Nil bonus mirrors the Hearts moon bonus.

## D-074 — Spades dialogue
- Date: 2026-11-25
- Status: Accepted
- Decision: Spades adds partnership triggers (spec 08 §Triggers): `spades.bid_nil`,
  `spades.nil_made`, `spades.nil_failed`, and `spades.trumped`, seen as `self`, `partner`, or
  `opponent`, and `spades.set` and `spades.bags`, seen as `us` or `them`. The shared `game.*`, `hand.*`, and
  `idle.human` triggers are reused with Spades meanings: a hand is "good" for the team that scored
  more that hand. All six characters got 26 new lines (156 in total), written in character with
  their running jokes, and voiced with their existing Piper voices (D-048).
- Why: Spades is played with a partner, so reactions to a partner's Nil or a well-timed trump are
  what make the table feel alive. Reusing the shared triggers keeps every existing line useful.

## D-072 — Spades screens, and a shared trick-taking table
- Date: 2026-11-25
- Status: Accepted (approved by the owner, 2026-11-25)
- Decision: The main menu gets **Play Hearts** and **Play Spades** side by side as the two gold
  buttons, with the five games still to come below them. Spades has its own setup screen and table
  (spec 17 §8, spec 12 §8): a bid panel with Nil and 1–13 and a **Suggested** bid, a "Bid 3 · Won 1"
  badge by each player, a two-team score panel, a per-team hand summary, and a team game-over
  screen. My stats shows Hearts and Spades side by side. Technically, everything the two games
  share (dealing, card gestures, trick play, speech bubbles, the pause menu, the coin award) moved
  from the Hearts table into one shared table class that each game extends, so Hearts behaves
  exactly as before and later trick-taking games reuse it.
- Why: Spades should look and feel like the Hearts table she already knows. The suggested bid helps
  a player who is new to bidding. It uses the same estimate as the computer players and can be ignored.

## D-075 — Card generator guards against invalid path numbers
- Date: 2026-11-25
- Status: Accepted (bug fix)
- Decision: The card generator snaps outline coordinates within 1e-9 of zero to exactly 0 before
  writing them, and refuses to write path data containing `NaN` or `Infinity`. A test checks every
  generated card (`tests/repo/card-art.test.ts`).
- Why: The owner found cards with no rank in the corner, in both Hearts and Spades: every 8 in the
  Rounded deck. The Nunito "8" has its contours starting exactly on the line the index is centered
  on, so after centering those x-coordinates were float leftovers like 3.5e-15. opentype.js 2.0.0
  formats such values as "NaN", and the browser then drops the whole rank path. The fix changed only
  those four card files.


## D-076 — Gin Rummy rules (first version)
- Date: 2026-11-25
- Status: Accepted (made by the assistant at the owner's request; approved by the owner, 2026-11-25)
- Decision: Standard 2-player Gin Rummy as in spec 18 §2: 10 cards each, the upcard offered first to
  the non-dealer, knock with 10 or less deadwood, 25 for gin or an undercut, lay-offs only after a
  plain knock, game to **100** with 25 per hand won, a 100-point game bonus, and a doubled shutout.
  The Ace is always low. A hand is dead when a discard leaves 2 cards in the stock. The computer
  deals first and the deal alternates. Melds, lay-offs, and the defender's best split are arranged
  **automatically** rather than by hand. No Big Gin and no Oklahoma variant in this version.
- Why: These are the rules in most rule books (pagat.com) and common apps. Arranging melds
  automatically is what computer Gin usually does: it removes fiddly drag-and-drop at the reveal and
  never costs the player points, because the arrangement is always the best one. 100 points takes
  about 7–8 hands between Medium players, a game length close to Hearts.

## D-077 — Rummy 500 rules (first version)
- Date: 2026-11-25
- Status: Accepted (made by the assistant at the owner's request; approved by the owner, 2026-11-25)
- Decision: 2-player Rummy 500 as in spec 18 §3: 13 cards each, a spread discard pile from which any
  card can be taken with all the cards above it (a card below the top must be used at once, in the
  next meld or lay-off), lay-offs on either player's melds score for the one who lays off, Ace low or
  high and worth 15, going out needs no final discard, the hand ends when the stock runs out, and the
  game is to **500**. The computer deals first and the deal alternates. No "calling rummy" on a
  missed lay-off, and no extra bonus for going out.
- Why: This is the common 500 Rum (pagat.com) for two players. "Must use it at once" is the usual
  pick-up rule, and enforcing it as "the next play" keeps a player from getting stuck with a card
  they can no longer meld. 500 is the game's name and takes about 4 hands, so no shorter option is
  needed. "Calling rummy" is left out because it would make the player watch for the computer's
  mistakes and is easy to miss on a tablet.

## D-078 — Gin Rummy and Rummy 500 computer players
- Date: 2026-11-25
- Status: Accepted (tuning expected)
- Decision: Both AIs use the same skill roll and "memory" model as Hearts and Spades. Gin: take a
  discard only if it joins a meld or allows a knock, knock early while the stock is deep and only
  with very low deadwood near the end, and discard the card that leaves the least deadwood, valuing
  live partial melds and avoiding cards the opponent seems to collect. Rummy 500: plan the most
  points that can go down, weigh each possible pick-up against the points it would leave stuck in
  hand, meld everything it can, and avoid discards the opponent can lay off. Rules and measurements
  are in spec 18 §2.9 and §3.8.
- Why: Simple, explainable heuristics that play recognizably well and scale cleanly with skill
  (measured by simulation). Rummy 500 is luckier than Gin, so its difficulty gap is smaller.

## D-079 — Gin Rummy and Rummy 500 statistics and KardCoins
- Date: 2026-11-25
- Status: Accepted (made by the assistant at the owner's request; approved by the owner, 2026-11-25)
- Decision: Each profile keeps Gin and Rummy 500 statistics and preferences (difficulty and
  opponent, or Random) (spec 15 §2). Both games pay **80 KardCoins for a win or 10 for a loss**, ×
  the difficulty multiplier, like Spades; Gin adds **+25 per gin** the player went (not multiplied).
  History reasons read "Gin Rummy: won (Medium) + 1 gin" and "Rummy 500: lost (Easy)". Profiles saved
  before these games get empty statistics and default preferences when loaded.
- Why: A 2-player game is won about half the time, like Spades, so the same 80/10 keeps coin earning
  even across games. Gin is the rare, exciting moment worth a bonus, like a moon or a Nil; Rummy 500
  has no equivalent rare event (going out happens almost every hand).

## D-080 — Gin Rummy and Rummy 500 dialogue
- Date: 2026-11-25
- Status: Accepted
- Decision: New triggers (spec 08 §Gin Rummy and Rummy 500 triggers): `gin.gin`, `gin.knock`,
  `gin.undercut`, `gin.dead_hand`, `gin.took_discard`, `rummy.went_out`, `rummy.caught`,
  `rummy.took_pile`, `rummy.layoff`, and `rummy.big_meld`, seen as `self` (the computer) or `human`.
  All six characters got two lines for each of the 17 triggers (204 in total), voiced with their
  existing Piper voices. Two existing lines that assumed four players were reworded and re-voiced:
  Marguerite's opener ("Fifty-two cards…" instead of "Four players, fifty-two cards…") and one of Gus's
  "you did well" lines ("You're making me look bad…" instead of "…the rest of us…").
- Why: The 2-player games have their own big moments (gin, undercuts, big pick-ups, getting caught),
  and the shared game-start, hand, and idle lines still fit a 2-player table.

## D-081 — Gin Rummy and Rummy 500 screens, and a shared base for every table
- Date: 2026-11-25
- Status: Accepted (made by the assistant at the owner's request; approved by the owner, 2026-11-25)
- Decision: The main menu has four gold play buttons in two rows: **Play Hearts | Play Spades** and
  **Play Rummy 500 | Play Gin Rummy**; Blackjack, Poker, and Solitaire stay "coming soon". Each new game
  has a setup screen with Difficulty and one opponent (or Random). The 2-player table (spec 18 §4) puts
  the computer at the top, the stock and discard pile in the middle (Rummy 500's pile spread out so
  every card shows), a meld row for each player, and the player's hand at the bottom with an
  **Arrange** button (Melds, the default, then Suit, then Rank; the Ace sorts low). Play is by tapping
  cards to select them and confirming with buttons in an action bar above the hand (Discard, Knock /
  Gin!, Meld, Lay off), with a prompt saying what to do next; dragging a card to the discard pile also
  discards it. Taking cards from deep in the Rummy 500 pile always asks for confirmation. Gin's end of
  hand shows both hands melded and the lay-offs moving before the results. **My stats** now shows one
  game at a time, with a tab per game, beside Recent KardCoins. Technically, everything all tables
  share (portraits, bubbles, dialogs, pause menu, coin award) moved into one base class, which the
  trick-taking table and the new rummy table extend.
- Why: Two taps (select, then confirm) instead of one avoids accidental discards and knocks on a
  tablet, where a mis-tap can't be undone, and the buttons only light up when the move is legal, which
  teaches the rules as she plays. Showing melds automatically helps a player who is new to Gin see
  her deadwood. Four game columns no longer fit on My stats, so it got tabs. The menu name stays
  "Rummy 500", as in the requirements (spec 01) and the old menu.

## D-082 — A Rules screen for every game
- Date: 2026-11-25
- Status: Accepted (asked for by the owner; the details were chosen by the assistant and approved by the owner, 2026-11-25)
- Decision: Every game has a **Rules** panel (spec 12 §10), opened from a round **?** button beside ☰
  on the table, from **Rules** in the pause menu, and from a **Rules** button on the game's setup
  screen. Opening it from the table pauses the game. The panel has a contents list of sections on the
  left and the scrolling text on the right. The text for each game is a Markdown file in
  `spec/content/rules/`, written in plain language for a new player: the goal, the deal, the order of
  play as numbered steps, special rules, scoring, winning, the rules FreeKards chose where versions
  differ (the decisions in D-008, D-070, D-076, D-077), how KardCoins are earned, and how to use the
  table's controls. A test checks that each file has the required sections and that its numbers match
  the engines. Every new game gets a rules file as part of being built.
- Why: A **?** icon is the familiar sign for help and needs no reading, and keeping it on the table
  means the rules are one tap away mid-hand, when a question actually comes up. Putting the text in
  `spec/content` keeps it editable without touching code and keeps it part of the source of truth.
  Explaining the house choices (for example, Gin's Ace is always low, Rummy 500 has no "Rummy!" call)
  heads off "that's not how we play it" surprises. The engine check stops the text drifting from the
  rules if a number is changed later.

## D-083 — App icon renders without scrollbars
- Date: 2026-11-25
- Status: Accepted (bug fix)
- Decision: The icon renderer (`scripts/render-icon.cjs`) shows the SVG as a block element on a page
  with scrolling turned off, and the icons were regenerated. A test decodes `build/icon.png` and checks
  that everything outside the tile, including the right and bottom edges, is fully transparent.
- Why: The owner saw a thin extra line along the right and bottom of the icon in the Linux panel. The
  SVG had been placed inline, so it sat on a line of text whose descender space made the page a few
  pixels taller than the 1024 px window. The page then showed scrollbars, and the capture included
  them: a light-gray strip down the right and along the bottom of `build/icon.png`. Every smaller
  Linux size and the Windows `.ico` are made from that image, so they all carried the line.

## D-084 — Longer test time limit, and re-tagging a failed release build
- Date: 2026-11-25
- Status: Accepted (bug fix)
- Decision: Every test may run for up to **60 seconds** (`testTimeout` in `vitest.config.ts`), instead of
  Vitest's 5-second default. If the build for a release tag fails before its draft release exists, the
  tag is deleted, the fix goes through a session PR, and the new merge commit is tagged
  (`runtimes/electron.md` §How to cut a release). A published release's tag is never moved.
- Why: The first v0.2.0 tag build failed because the Spades simulation test (200 AI-only games) took
  just over 5 seconds on a busy GitHub runner, although it passed on the same code minutes earlier.
  The simulations are meant to be long; a real hang still fails, just later. No release had been
  created, so moving the tag was safe, and it keeps the version number the owner asked for.


## D-085 — Gin Rummy discard prompt says "Lowest deadwood after discard"
- Date: 2026-11-27
- Status: Accepted (owner request)
- Decision: In Gin Rummy, the discard prompt with no card selected reads "Choose a card to discard ·
  Lowest deadwood after discard: N" (it was "Best deadwood: N"). N is unchanged: the least deadwood any
  legal discard would leave (spec 18 §4.4).
- Why: While play-testing, the owner asked what the number meant. "Best deadwood" did not say that it
  counts the hand after a discard, or that it is the lowest of the possible discards.

## D-086 — Felt texture and a choice of table colors
- Date: 2026-11-27
- Status: Proposed (texture strength and colors chosen by the assistant; owner to review on the table)
- Decision: The table felt gets a fine generated noise texture, blended with "overlay" over its color
  gradient, so it reads as felt rather than a flat shade. A new per-player setting, **Table color**,
  offers five felts: Green (default, unchanged), Blue, Burgundy, Gold, and Amber. Panels, dialogs, and
  drop-down lists take a dark tint of the felt's color. Exact values: `07-themes.md` §Classic Casino
  table felt; the setting: spec 16 §6.
- Why: Owner request (R-009): most card games give the table "a very light, subtle texture like it is
  felt", and players should have more colors, "blue and maybe some subtle shades of dark red and/or
  gold or orangish, but nothing too garish". The texture is generated by code, not an image, so there
  is no asset to license and it scales to any screen. Overlay blending keeps each felt's hue. The
  colors are dark and muted, like the existing green, so the white cards, gold text, and brass trim
  still stand out. Three texture strengths and four grain styles were compared on all colors; the
  "fine, medium" grain was chosen as visible up close but quiet at a glance. Gold and Amber are both
  offered because the owner named both "gold" and "orangish".

## D-087 — Felt texture that holds up on 4K screens
- Date: 2026-11-27
- Status: Proposed (owner to review on his 4K monitor and the tablet)
- Decision: The felt texture of D-086 is replaced by two noise layers: a **grain** a few logical units
  across (base frequency 0.5) with its contrast stretched, and faint sideways **fibers**. Each tile is
  drawn at 4× resolution. Exact values: `07-themes.md` §Classic Casino table felt.
- Why: The owner reported that on his 4K monitor every felt looked smooth. D-086's grain was about one
  logical unit across, so at 1080p it showed as pixel-level speckle, but when the table is scaled up
  about 1.6× for 4K it was smoothed away. Measured fine-detail contrast at 4K was 1.6 (out of 255) with
  the old texture and 3.2 with the new one; at 1920 × 1280 it went from 2.4 to 4.2. Six variants were
  compared at both scales: a coarser grain looked like sandpaper, and a large mottle looked cloudy.

## D-088 — Poker: Five-Card Draw, fixed limit, for KardCoins
- Date: 2026-11-27
- Status: Proposed (chosen by the assistant at the owner's request; listed for his review)
- Decision (stakes superseded by D-096): The first poker game is **Five-Card Draw** for the player and three computer players
  (spec 19 §2): antes, no opening requirement, **fixed-limit** betting (small bet before the draw, big
  bet after, a bet and three raises per round), one draw of **0 to 5 cards**, standard hand ranks with
  the A-2-3-4-5 straight, no wild cards, split pots with side pots. Three stakes, Low 5/10/20, Medium
  10/20/40, High 25/50/100 (ante/small/big), with buy-ins of 200, 500, and 1,000 (spec 19 §3). Hand
  ranking, pots, and betting are separate modules so later variants reuse them.
- Why: Owner request (R-010): "basic 5 card draw poker", the first game that uses KardCoins, with more
  poker variants and Blackjack to follow. Fixed limit keeps the choices to a few big buttons (no bet
  sizing) on a tablet and keeps the computer players simple and predictable; no-limit can come with
  Hold'em. No openers ("Jacks or better") and a free choice of discards make the game easier to learn;
  the computer players' strategy still behaves like a Jacks-or-better table (§5.3). Four seats reuse
  the Hearts and Spades table positions. Settles open question Q6.

## D-089 — Five-Card Draw computer players
- Date: 2026-11-27
- Status: Proposed (tuned by simulation)
- Decision: Computer players estimate their chance of winning by dealing out random hands for the
  other players (and, before the draw, playing out everyone's draw), filtered by what each player has
  shown when the skill roll succeeds, then compare it with fair-share and pot-odds thresholds; risk
  adds bluffs and loose calls (spec 19 §5).
- Why: Simulated equity handles every situation (draws, number of opponents, after the draw) with one
  rule instead of a hand-strength table per case, and the "read" maps skill onto something a person
  would recognize as better play. With a single bar for betting and raising they checked 657 of 896
  first-round decisions and 90% of hands reached a showdown, so betting and raising got separate bars.

## D-090 — The casino regulars: computer players with their own KardCoins
- Date: 2026-11-27
- Status: Proposed (chosen by the assistant at the owner's request; listed for his review)
- Decision: Every computer character keeps a KardCoin balance, **per player profile**, starting at
  500. After each game the player finishes, the regulars who played are paid like her for their own
  result (no special bonuses), and everyone else plays one simulated background game: a coin-earning
  game (a Hearts-style finish weighted by skill) or, with 200+ coins and chance 0.35, a betting game
  that can win or lose a share of their balance (weighted by skill and sized by risk). Older profiles
  catch up one background round per finished game. Poker chips come out of the player's and the
  regulars' balances at the buy-in and go back when the player leaves; chips are saved after every
  hand and returned if the app closes mid-session (spec 15 §6).
- Why: Owner request (R-010): the regulars should start at 500 "like you", be "given amounts
  requisite to the totals you would earn" when they play with the player, and "earn or lose" in the
  background otherwise, "a lightweight simulation of a casino". Per-profile balances keep two people
  on one tablet from changing each other's casino, and fit the existing per-profile coins. Background
  games use the same payouts as the player's games so the regulars keep pace with her; the betting
  games add the losses the owner asked for, and skill makes the good players richer over time.
  Bonuses (moons, Nils, gins) aren't tracked for the computer players, so they are left out. Moving
  chips in and out of balances, rather than settling hand by hand, means a session can never lose or
  create coins, and saving after each hand means a crash never does either.

## D-091 — Poker chips and chip sounds
- Date: 2026-11-27
- Status: Proposed (chosen by the assistant; the owner picks sounds by ear and can swap them)
- Decision: Six chip values (1, 5, 25, 100, 500, 1,000) in the usual casino colors, drawn by our own
  generator seen at an angle so they stack (spec 07 §Poker chips), and amounts drawn as the fewest
  chips in stacks of up to 12 (spec 19 §4.3). Four new sound cues use the chip sounds of the Kenney
  Casino Audio pack already in the app (CC0): `chips.bet` (chip-lay), `chips.raise` (chips-stack),
  `chips.collect` (chips-collide), `chips.win` (chips-handle) (spec 13 §2).
- Why: Owner request (R-010) for chip and chip-stack graphics, with sounds and animations for antes and
  bets. Generated SVGs are original MIT work like the cards, need no font at run time, and stay sharp
  at any scale. The usual colors (red 5, green 25, black 100) read as chips at a glance. Kenney's pack
  is the same source and license as the card sounds (the zip matches the hash in the asset register);
  16 more of its files were copied unmodified.

## D-092 — Poker screens and the regulars at the table
- Date: 2026-11-27
- Status: Proposed (chosen by the assistant; listed for the owner's review)
- Decision: A Poker setup screen (game, stakes, difficulty, 1 to 3 opponents or Random, with each
  regular's KardCoins and "Short on coins" for those who can't afford the stakes). The table reuses
  the Hearts seats, with chip stacks, bets, a pot, a dealer button, action tags, an action bar for
  betting and drawing, and a showdown that brings the regulars' hands to the middle. Leaving is in the
  pause menu (mid-hand: fold the rest, then leave) and between hands; a summary shows the result. A
  regular who runs out buys more (chance = risk) or leaves, and another regular may take the seat. The
  player can buy more chips. The stats page gets a Poker tab and a Casino regulars leaderboard (spec
  19 §3.3, §4; spec 15 §4).
- Why: The owner asked for poker with chip animations and for the regulars' coins to matter. Picking
  1 to 3 opponents allows a quiet heads-up game; showing coins on the setup screen explains why
  someone can't play. Folding out the current hand when leaving keeps the chips honest without asking
  the player to wait, and the regulars coming and going is the "casino with regulars" the owner
  described. Poker has no final score, so sessions end when the player leaves, and "Play again" goes
  back to the setup to choose stakes again.

## D-093 — Poker dialogue
- Date: 2026-11-27
- Status: Proposed (lines written with Claude, voiced with each character's voice; owner to review)
- Decision: Ten poker triggers (spec 08 §Poker triggers) and 222 new lines across the six
  characters, in their established voices and running jokes, voiced with the existing Piper voices.
- Why: Every other game has its own reactions; poker's big moments (bluffs, standing pat, bad beats,
  going broke, a new regular sitting down) are natural places for the regulars to talk. One line was
  rewritten before voicing because it leaned on a body-type joke (spec 08 tone rules).

## D-094 — Poker chips 1.5 times bigger
- Date: 2026-11-27
- Status: Accepted (owner request)
- Decision: Chips on the poker table are drawn 84 units wide instead of 56 (1.5×), with the stacking
  step and the gap between stacks scaled to match (8.4 and 9), at most 10 chips per stack (was 12), and
  slightly larger amounts. West's and East's stacks move 60 toward the center and North's 45 further
  left so the bigger stacks clear the cards and portraits (spec 19 §4.2–4.3). Amends D-091 and D-092.
- Why: After seeing screenshots of the table, the owner said the chips were "just too small" and
  asked for "at least 1.5X their current size". Ten per stack keeps a tall stack under 150 units.

## D-095 — Chip stacks build up when players sit down
- Date: 2026-11-27
- Status: Proposed (owner request; the timing was chosen by the assistant)
- Decision: When the player sits down at the poker table, each seat's stack is built chip by chip,
  each chip dropping in with a small bounce and a soft click, the player's first and then the
  regulars', overlapping (spec 19 §4.3). Regulars who sit down or buy more chips, and the player buying
  more, build their stacks the same way. A player's stack (not bets or pots) keeps some 5s and 25s,
  like a cashier's buy-in, instead of the fewest chips. New sound cue `chips.stack`.
- Why: The owner asked for "a stacking animation to make the stacks showing up at the beginning of the
  game more interesting". With the fewest chips a 200 buy-in was only two black chips, which makes for
  a dull build and a flat-looking stack; a cashier's mix gives three colorful columns. Overlapping the
  seats keeps the whole intro to about two seconds, and it follows Game speed.

## D-096 — Lower poker stakes
- Date: 2026-11-27
- Status: Accepted (owner request; Medium and High chosen by the assistant)
- Decision: Low stakes are ante 1, bets of 5 and 10, buy-in 100 (minimum 25). Medium is ante 2, bets
  of 10 and 20, buy-in 200 (minimum 50). High is ante 5, bets of 20 and 40, buy-in 400 (minimum 100).
  At every level the big bet is twice the small bet, the buy-in 20 small bets, and the minimum 5
  (spec 19 §3.1). Supersedes D-088's stakes. A "big pot" for dialogue is now 5 big bets instead of
  20 antes. Small amounts mean many 1s and 5s, so a player's stack keeps 4 chips each of 1, 5, and 25
  (instead of D-095's 5 of 5 and 4 of 25), a stack holds at most 8 chips, a pile is at most 3 stacks
  wide with any more in a row in front (big values in front), and the side stacks sit a little lower
  (spec 19 §4.2–4.3).
- Why: The owner: "many players want to just be really casual, so let's make the low stakes option be
  really low stakes, with 1 ante and bets of 5 or 10. Adjust the other stakes settings downward
  accordingly. That also helps fix the high-stakes game being a bit too high as well." Each level now
  doubles the bets of the one below, and a regular's 500 starting coins cover even the High buy-in
  with room to buy more. Simulations show the same kind of play at every level (about 72% of hands
  reach a showdown). With antes of 1 or 2, a threshold based on antes would call almost every pot big,
  so it follows the big bet. The engine tests keep the old values as fixed test stakes. Rows keep any
  pile within the space the table leaves beside each player; the first try (more columns) ran into
  the cards and portraits, and tall stacks reached the nameplates.

## D-097 — Chips visibly fly when players ante, bet, and win
- Date: 2026-11-27
- Status: Accepted (owner request, and a bug fix)
- Decision: Flying chips carry the amount as a pile that arcs slightly and lifts mid-flight, with a
  shadow, like a hand pushing chips across; chip flights take 420 ms (450 ms when the round's bets go
  to the pot) instead of 320 and 380 (spec 19 §4.3–4.4).
- Why: The owner asked for "an animation of their chips going from their stack into the middle,
  similar to how the cards currently animate". The table already moved chips (stack to bet spot, bets
  to the pot, pot to the winner), but a bug drew every flying pile empty, so the chips seemed to jump.
  A check in the running app counted 19 flights in 12 seconds with no chips in any of them; after the
  fix, all 19 carry chips. The arc, lift, and slightly longer time make each flight easy to follow.

## D-098 — A chip meter for the player's own chips
- Date: 2026-11-27
- Status: Proposed (owner request; the design was chosen by the assistant)
- Decision: The player's chips are shown in a large meter above her stack ("Your chips", 50 px gold
  number, and the KardCoins she has away from the table). It turns red and pulses with "Running low!"
  at 3 big bets or fewer, and every gain or loss floats up from it as "+N" or "−N". The small amount
  under her own stack is dropped, and her stack moves 58 lower to make room (spec 19 §4.2).
- Why: The owner: the total "is kind of small and unobtrusive right now and it is easy to overlook that
  you are going way down close to nothing". The warning catches the moment that matters (about one
  more hand's worth of betting left), the floating changes connect each bet and win to the total,
  and the balance away from the table tells her whether she could buy more chips.

## D-099 — The pause menu is centered, and nobody talks while the game is paused
- Date: 2026-11-27
- Status: Accepted (owner request)
- Decision: The pause menu (☰ or Esc) is centered vertically on the table. Pausing (the pause menu,
  or Rules opened during play) closes any speech bubble, stops its voice clip, and drops queued
  comments; no comment, including the idle reminder, is shown until play resumes (spec 12 §6).
- Why: The owner noticed the pause menu sat low. Dialogs are deliberately 150 below center so speech
  bubbles don't cover them, and the pause menu, the tallest dialog, inherited that and nearly touched
  the bottom edge. While paused no game events happen, but a bubble already showing, or the idle
  comment after 20 s on the player's turn, could still appear; silencing the table while paused
  removes that case, so the menu can be centered safely. Checked: centered exactly, and no bubble after
  25 s paused on the player's turn.

## D-100 — Say why play continues after a tie at the end of a game
- Date: 2026-11-28
- Status: Accepted (owner report)
- Decision: When a Hearts hand leaves someone at 100 or more but two or more players tied for the
  lowest score, the Hand results dialog adds a note naming who passed 100 and who is tied, e.g. "The
  Professor has 106, but Coach and Grumbles are tied for lowest (60), so play continues." Spades does
  the same when the teams are tied at the end ("The scores are tied at 310, so play continues."). The
  rules themselves don't change (spec 06 §2, spec 17 §5).
- Why: The owner saw the Professor at 106 with the game still going and reported it as a bug. The
  engine was right (Coach and Grumbles were tied at 60, and the tie rule is in the Rules screen), but
  nothing at the table explained it.

## D-101 — Pushes, merges, and CI waits run in a background agent
- Date: 2026-11-28
- Status: Accepted (owner request)
- Decision: Any push, pull-request merge, tag push, or wait on a GitHub Actions run that the owner asks
  for is handed to a background agent, `ci-shipper` (`.claude/agents/ci-shipper.md`, Haiku model,
  Bash only). The main session keeps working with the owner meanwhile and relays the agent's report
  when it finishes. Details are in `04-process.md` §CI hand-off.
  - The agent never edits files, commits, switches branches, force-pushes, pushes to `main`, or
    publishes a release. It merges only when the owner asked for a merge, only with a merge commit,
    and only after every check has passed. If a check fails, it stops and reports the failing job's log.
  - A project hook (`.claude/settings.json`, `.claude/hooks/ci-guard.py`) enforces this. In the main
    session it blocks `git push`, `gh pr merge`, `gh pr checks --watch`, and `gh run watch` with a
    message naming the agent. The agent prefixes those commands with `FREEKARDS_CI_AGENT=1`, which
    the hook lets through.
  - `04-process.md` §Git step 4 now says what has been the practice: the owner merges, or asks the
    assistant to merge (D-059 is otherwise unchanged).
- Why: The owner asked not to wait in the main session while GitHub builds and tests: "I'd like to not
  have to wait around on the main thread while that happens." A CI run with all four installers takes
  about 4–5 minutes. The work is mechanical, so a small, fast model is enough, and the hook turns the
  rule from a habit into a guard.

## D-102 — Solitaire: five games, Klondike draw by choice, KardCoins, and an optional commentator
- Date: 2026-11-28
- Status: Accepted (owner's choices)
- Decision: Solitaire comes as five games: **Klondike, FreeCell, Spider, Pyramid, and Golf** (answering
  Q7). Klondike's draw (1 or 3 cards) is the **player's choice** on the setup screen. Solitaire earns
  **KardCoins** and keeps statistics. A character can **watch and comment**, and a setting turns the
  commentator off. Spec 20.
- Why: Owner's answers on 2026-11-28 (variants: all four offered, read as Pyramid and Golf both;
  draw: player's choice; "Coins and a commentator, but make the commentator optional via a setting").

## D-103 — Solitaire rules: one engine for all five games
- Date: 2026-11-28
- Status: Proposed
- Decision: All five games share one state model of fixed piles, moves, and events (spec 20 §1).
  Rule choices where versions differ:
  - **Klondike:** unlimited redeals in Draw 1 and Draw 3; a foundation card may come back to a
    column; cards never move between foundations.
  - **FreeCell:** the standard move limit (free cells + 1) × 2^(empty columns); no moves off the
    foundations or between free cells.
  - **Spider:** 1, 2, or 4 suits; a full King-to-Ace run of one suit clears by itself; no deal while
    a column is empty.
  - **Pyramid:** only the top of the waste is available (not the stock's top card); 2 redeals
    (three passes); a card can't pair with one covering it; the game is won when the pyramid is
    cleared.
  - **Golf:** one rank up or down with no wrap (a Queen may go on a King); one pass through the stock.
  - Spider's 104 cards are named `<card>:<copy>` so every card is unique.
- Why: These are the most common rules in today's solitaire collections. Unlimited Klondike redeals
  and Undo keep it relaxed for a family tablet.

## D-104 — Solitaire help: Hint, No more moves, Finish, and Undo
- Date: 2026-11-28
- Status: Proposed
- Decision: A move-scoring table (spec 20 §7.1) drives the **Hint** button (avoiding positions already
  seen), the "**No more moves**" check, where a tapped card goes, and the self-playing demo. **Finish**
  plays out a Klondike game once everything is face up and the stock is empty, and a FreeCell game once
  every column is in order. **Undo** is unlimited. The hint is a simple guide, not a solver.
- Why: The player should never be left wondering whether a move exists. A full solver (especially for
  FreeCell) is much more work and can come later if the hints feel weak (R-003).

## D-105 — The solitaire table and setup screen
- Date: 2026-11-28
- Status: Proposed
- Decision: One **Play Solitaire** button opens a setup panel (game, Draw or Suits, who's watching).
  The table draws every card at scale 0.8 with a bar at the bottom (game, moves, time, Undo, Hint,
  Finish); taps send a card to its best place, drags choose the place; Pyramid pairs by two taps or a
  drag. Layout, timings, and sounds are in spec 20 §8. Leaving without **Give up** isn't recorded.
- Why: One button keeps the main menu tidy. Smaller cards fit Klondike's long columns and Spider's ten
  columns on the 3:2 tablet without scrolling. Tap-to-move suits a touch screen; dragging is there for
  players who want to choose.

## D-106 — Solitaire KardCoins, statistics, and the commentator
- Date: 2026-11-28
- Status: Proposed
- Decision: A win pays by variant (Klondike Draw 1 60, Draw 3 100, FreeCell 50, Spider 40 / 90 / 150,
  Pyramid 60, Golf 100); a game not won pays a quarter of that for the share of cards cleared.
  Statistics are kept per variant (played, won, streaks, best time, fewest moves, coins). The
  commentator is a character from the roster (chosen or random) with 8 solitaire triggers and 19 lines
  each (114 voiced lines), idle comments after 45 s then every 90 s. The setting is **Commentator**
  (On by default) in the player's Settings. Spec 15, 16, 20.
- Why: Payouts follow how hard each variant is for a person to win (a 4-suit Spider win is rare, a
  1-suit one is common), and the "good try" share rewards progress without paying for dealing and
  quitting. Solitaire players think longer than in other games, so the commentator waits longer before
  an idle comment.

## D-107 — Solitaire win: suit fireworks
- Date: 2026-11-28
- Status: Accepted
- Decision: A solitaire win is celebrated with **suit fireworks** before the game-over dialog: the
  table dims, rockets burst over it, every other burst drawing a heart, diamond, spade, or club, and
  suit symbols tumble out. About 8.5 s; a tap or key skips it. Spec 20 §8.5.
- Why: Researched win celebrations, then built and recorded five (bouncing card cascade, card
  fountain, suit fireworks, a spinning card ring, and confetti cannons), and showed the owner the best
  three. Players love a celebration but dislike one that is cut off or can't be skipped, so it plays
  to the end and skips on a tap. The owner chose the fireworks because they are the most FreeKards'
  own: the owner wants to copy what other games have done as little as possible, and the bouncing
  cascade is the classic Windows Solitaire win.

## D-108 — Solitaire: Highlight matches when dragging
- Date: 2026-11-28
- Status: Proposed (the option itself was asked for by the owner; where it lives, its default, and its
  look were chosen by the assistant)
- Decision: A **Highlight matches** option (On | Off, default Off) on the Solitaire setup screen, saved
  with the other solitaire choices. With it On, while cards are dragged, the card or empty place they
  would go onto if let go there pulses white. Spec 20 §8.1 and §8.3, spec 15.
- Why: The owner asked for it to make very casual play easier: you see a card is a match before you let
  go. The glow comes from the same rule that decides where a dropped card lands, so it never promises a
  move that won't happen. It's on the setup screen because the Settings panel is full on a 3:2 screen
  and the option is only for solitaire. Off by default because the owner described it as an option to
  turn on. White, pulsing, so it isn't mistaken for Hint (gold) or a Pyramid choice (blue); each
  glow starts at its brightest, because starting dim made it seem to lag (owner's play-test).

## D-109 — Voice clips: respell words the speech engine would spell out
- Date: 2026-11-28
- Status: Accepted
- Decision: Words with no vowels are respelled for the text-to-speech engine only, from a list in
  `spec/content/voice-respellings.json`: Hm → Hmm, Hmph (or Hmpf) → Humph, Tsk → Tisk. Speech bubbles
  keep the original spelling. The voice build regenerates a clip whenever its respelled text changes,
  and a test fails if a line has a vowel-less word that is neither respelled nor known to be said
  well. Extends D-047's ALL-CAPS rule. Spec 08 §Dialogue.
- Why: The owner heard "hm" and "hmph" read out as letters. espeak-ng (inside Piper) spells out any
  word it can't pronounce; "Hmm" and "Humph" are words it knows. Ten clips changed (Gus 1, Dot 1,
  Marguerite 1, Reginald 7). "Tsk" was said as "tusk", so it became "tisk".

## D-110 — Character portraits: drawn in code, inked cartoon style
- Date: 2026-11-28
- Status: Accepted (style chosen by the owner); the details are Proposed
- Decision: Characters get cartoon portraits, drawn from geometry by `scripts/generate-portraits.mjs`
  as original MIT work, one SVG per expression (neutral, happy, annoyed, smug), in the **inked** style:
  bold dark outlines and one shade. They replace the placeholder circle wherever a character's face
  is shown; a character without art keeps the circle. Gus is the first; only his neutral face is shown
  so far. Classic Casino's portraits are cartoons, not the realistic ones spec 07 first planned.
  Spec 07 §Character portraits, spec 12 §4.
- Why: The owner wanted real cartoon faces without any risk of infringing anyone's art. Drawing them
  in code means nothing is copied or traced, the faces stay sharp at any size, and a new expression
  costs a few lines. The assistant drew Gus in three styles (flat shading, inked outlines, and a
  chunky big-eyed style) with four expressions each, shown at full, table, and picker size; the owner
  chose inked. Portraits are SVG rather than the PNG the draft manifest said, like the cards and
  chips.

## D-111 — Portraits for Dot, Coach, The Professor, Bernie, and Reggie
- Date: 2026-11-29
- Status: Proposed (the owner asked for all five in Gus's style; how each looks was chosen by the
  assistant)
- Decision: The other five roster characters are drawn in the inked style, each from the look in
  their character file, with all four expressions. Spec 07 §Character portraits lists the details.
  Props that sit on the table or in a lap (Dot's knitting, Coach's shaker bottle) are left out of the
  head-and-shoulders view; Coach's double thumbs-up shows on his neutral and happy faces.
- Why: The owner liked Gus and asked for the rest in the same style. Each keeps the placeholder's
  background color family, so players who know the circles still find them. Hair is the hardest part
  at small sizes, so each character's hair has a distinct outline: a bun, spikes and a headband, a
  cloud of curls, a teased bouffant, a widow's peak.

## D-112 — Faces that react during play
- Date: 2026-11-29
- Status: Proposed (the owner asked for the expressions to be used to semi-animate the characters by
  situation; which face for what, and the timing, were chosen by the assistant)
- Decision: Three more expressions (surprised, sad, thinking) and a blink frame are drawn for every
  character. At the table each computer player shows a reaction face for 2.6 s whenever a game moment
  concerns them, keeps the face for their line while speaking, shows thinking during their turn, and
  otherwise blinks every few seconds. The face for each trigger is content, in
  `spec/content/expressions.json`, with per-character exceptions. Spec 08 §Faces, spec 07 §Character
  portraits.
- Why: The dialogue triggers already say what each moment means to every computer player, so the
  faces follow the same events, and every player reacts, not only the one who speaks: three faces
  reacting to the Queen of Spades at once is what makes a table feel alive. Swapping whole pictures
  (rather than moving parts) keeps it simple and identical on every engine; blinking and thinking fill
  the time between events. All faces are loaded up front so a swap never flashes blank. Reactions use
  only what everyone at the table can see, so a face never gives away a hidden card; a regular who
  wins a pot with a bluff looks just as happy as one who won honestly.

## D-113 — Kings Corners: the rules, with the draw and must-play rules as setup options
- Date: 2026-11-29
- Status: Accepted (the owner chose the name and made both disputed rules options; the other rules
  are the ones every source agrees on)
- Decision: Add **Kings Corners** for 2 to 4 players (spec 21): 7 cards each, four foundation cards in
  a cross, corners started only by Kings, building down in alternating colors, moving whole piles,
  any card into an empty foundation space, 10 points per King and 1 per other card left, lowest score
  wins. Two setup options: **Draw** (End of turn, the default, or Start of turn) and **Playable cards**
  (Optional, the default, or Must be played). Game length: to 25 (default), to 50, or one hand. The
  other variants in the sources are listed in spec 21 §10 for later.
- Why: The owner asked to add the game ("Can you look up that game and see if you can get all the
  necessary info required to build it?"). Pagat, Wikipedia, and Bicycle agree on everything except
  when to draw and whether playable cards must be played. The owner: "You can use the more canonical
  name of 'Kings Corners'… I think maybe we should make items 1 and 2 options for the user to select
  at the start of the game… The item 7 variants can be left for later." The assistant chose the
  details the sources leave open: a foundation pile with a King at the bottom may move into an empty
  corner (so a King dealt into the cross can reach a corner at any time, which covers Pagat's setup
  rule); a pile never moves into an empty space (it would only relocate it); a hand is blocked when the
  stock is empty and everyone in turn passes without playing; and the computer on the player's right
  deals first, so the player plays first.

## D-114 — Kings Corners computer player
- Date: 2026-11-29
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-11-30)
- Decision: A greedy player (spec 21 §6): Kings to corners, then pile moves, then builds (preferring
  cards the hand can keep building on), then the best card for an empty space, then finish. Weaker
  players overlook pile moves (0.5 × (1 − skill)) and, when holding back is allowed, builds
  (0.2 × (1 − skill)), and fill spaces with a random card on an unskilled turn.
- Why: Shedding cards is almost always right in Kings Corners, so a greedy order plays well; the skill
  model makes weaker players miss the less obvious moves, as people do. The first tuning (overlooking
  every move at 1 − skill) made Hard beat Medium 90% of the time; the chances were lowered until it
  was about 68%, close to Gin Rummy (78%).

## D-115 — Kings Corners screens
- Date: 2026-11-29
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-11-30)
- Decision: A setup screen with the player count, game length, the two rule options with a sentence
  explaining them, difficulty, and opponents. The table puts the eight piles in a 3 × 3 cross around
  the stock, each pile fanned to the right and centered on its place, with the computer players at
  the Hearts seats. A tapped card plays at once when it has one place; otherwise its places glow (the
  Highlight matches pulse) and the player taps one; cards can also be dragged. A tapped pile moves the
  same way. One button finishes the turn: Draw a card, or End turn. A Play Kings Corners button joins
  the main menu (spec 21 §7, spec 12 §1).
- Why: The cross is how the game is laid out on a kitchen table, and fanned piles keep every card
  readable, which matters because the next move depends on the top cards and the pile bottoms. Playing
  at once when there is only one choice keeps the game as quick as Hearts; glowing targets explain the
  rest without words. Making the start-of-turn draw automatic saves a tap every turn.

## D-116 — Kings Corners statistics, KardCoins, and dialogue
- Date: 2026-11-29
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-11-30)
- Decision: Stats and saved choices as in spec 15 §2. KardCoins by finishing place and player count (4:
  100/40/15/5 as in Hearts; 3: 80/25/10; 2: 60/10) × difficulty × game length (to 25 ×1, to 50 ×1.5,
  one hand ×0.5), plus 5 per hand the player went out; opponents are credited by their own place.
  Twelve new dialogue triggers (spec 08 §Kings Corners triggers) with two lines per character, 144
  voiced lines, and a face for each trigger in `spec/content/expressions.json`.
- Why: Beating three players is harder than beating one, so the payout grows with the table, with the
  4-player numbers matching Hearts. A one-hand game is quick, so it pays half; a game to 50 is about
  twice as long and pays 1.5×. The going-out bonus rewards the moment the game is about. The triggers
  are the moments players react to at a real table: a King reaching a corner, a big turn, one card
  left, going out, and being caught holding a King.

## D-117 — v1.0.0: the first full release
- Date: 2026-11-30
- Status: Accepted (owner's choice)
- Decision: The release after v0.5.0 is **v1.0.0**, with the same games and features as v0.5.0. It
  is a normal GitHub release, not a pre-release (D-069 already marks only `0.x` versions as
  pre-releases, so the release workflow is unchanged). The README no longer calls FreeKards a
  pre-release.
- Why: Owner, 2026-11-30: "It may be time for us to release v1.0.0 and kick this [thing] off formally."
  A full release also becomes GitHub's **latest release**, which pre-releases never are, so the
  website (R-013) can link to it.

## D-118 — A website on GitHub Pages
- Date: 2026-11-30
- Status: Accepted (the owner asked for it and approved the demo; details chosen by the assistant)
- Decision: A one-page website in the app's Classic Casino look, built from `site/` by
  `scripts/build-site.mjs` and deployed to GitHub Pages by `.github/workflows/pages.yml` (spec 22).
  It links to GitHub's latest release: the links are written in when the site is built, which happens
  whenever a release is published, and the page checks GitHub for a newer release when it opens. The
  big download button suggests the installer for the visitor's computer. freekards.org reaches it
  through the owner's existing redirect.pizza redirect, so the repository sets no custom domain.
- Why: Owner, 2026-11-30: "something nicer than the default repository link to send people to from
  the freekards.org domain", in "a look and feel that is based on the look and feel of the game", with
  "direct links to the most recent release's assets for each OS+CPU Architecture combination". The
  owner left the link method to the assistant. Writing links in at build time works without
  JavaScript and never hits GitHub's per-visitor rate limit; the in-page check covers a deploy that
  did not run. Installer names carry the version, so GitHub's fixed "latest download" URLs cannot be
  used. Keeping the owner's redirect avoids DNS changes.

## D-119 — macOS builds: one universal app, signed ad hoc
- Date: 2026-11-30
- Status: Accepted (the owner chose the assistant's recommended options; a Mac tester is being found)
- Decision: FreeKards ships for macOS as one **universal** app (Intel and Apple Silicon) in a
  drag-to-Applications `.dmg`, `FreeKards-<version>-mac-universal.dmg`, built on GitHub's Apple
  Silicon runner and launch-tested in CI on Apple Silicon and Intel. It needs macOS 13 Ventura or
  later. It is signed **ad hoc**, with no Apple Developer ID or notarization for now (Q3), so on first
  launch users confirm it once under System Settings → Privacy & Security → Open Anyway; the website,
  README, and release notes explain this. On the Mac the app has the standard menu bar (app, Edit,
  View, Window), closing the window quits on every platform, and the icon is redrawn on Apple's 824 px
  grid. The website names the Mac and offers the download only for releases that include it.
- Why: Owner, 2026-11-30: "I would love to round out the desktop deliverables with mac versions of the
  app if possible", for "older intel macs as well as newer ARM-based" ones. One universal app means no
  wrong download: Safari reports every Mac as Intel, and the spec wants one simple installer. Ad-hoc
  signing is free and matches the unsigned Windows installer (D-068); without any signature Apple
  Silicon reports the app as damaged. Electron 45 requires macOS 13, so the oldest Intel Macs it
  reaches are from about 2017; reaching older ones would mean an Electron without security fixes. A
  Mac without the standard menu loses Cmd+Q and copy and paste. Most Mac games quit with their window.


## D-120 — Blackjack: regulars at the table, chips to bet, a Hint, and three rule options
- Date: 2026-12-01
- Status: Accepted (the owner's choices)
- Decision: Add **Blackjack** (spec 23). The player plays against a faceless **house dealer**, and
  chooses **0 to 4 regulars** to sit at the table, each playing their own hands with their own
  KardCoins (or Random). Bets are made by **tapping chips** that fly onto the player's spot, with
  Clear, Rebet, and Deal. A **Hint** button gives the basic-strategy move. The rules are the standard
  casino set: blackjack pays 3 to 2, the dealer checks for blackjack, double on any first two cards
  and after a split, split up to 4 hands (split Aces one card each), insurance; with three setup
  options: **decks** (1, 2, or 6; default 6), **soft 17** (dealer stands, the default, or hits), and
  **late surrender** (off by default).
- Why: Owner, 2026-12-01: "I think it's time to add blackjack now." Offered a choice for each, the
  owner picked "You choose 0 to 4 regulars" (over regulars always playing, or one-on-one only), "Tap
  chips onto the spot" (over bet buttons), "Hint button" (over no hints, or a warning on mistakes),
  and "Standard set + a few options" (over a fixed set, or matching the old Hoyle game). The dealer is
  the house in every option: a character dealing would be playing against everyone, and new
  characters are the main player's to suggest (Q12).

## D-121 — Blackjack table, stakes, and screens
- Date: 2026-12-01
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-12-02)
- Decision: Stakes Low 5–50 (buy-in 100), Medium 10–100 (200), High 25–250 (500); minimum buy-in 5
  minimum bets (spec 23 §2). Chips, buy-ins, more chips, regulars leaving and sitting down, saving
  after every round, and cashing out work as in poker. The table (spec 23 §4.2): dealer, shoe, and
  discard tray along the top; the felt's printing along a curve; five betting spots on a curve, the
  player's in the middle, played in casino order from the dealer's left (the player's far right);
  hands fanning away from the middle; totals and results in pills beside each hand; chips at 0.7 of
  the poker size; the chip meter in the bottom-left corner; the betting tray and move buttons at the
  bottom center. Setup: stakes, the three rule options, difficulty, Regulars (Just me to 4), and who.
  Blackjack takes the "coming soon" place on the main menu.
- Why: The table copies the shape every real blackjack table has (the dealer facing a curve of spots,
  the printed rules), not any program. Hands fan away from the middle so the left and right halves
  mirror each other and every total fits on the screen at the far seats (tested at 3:2, 16:9, 4:3,
  and 16:10). The poker stakes ladder (buy-in 20 minimum bets) carries over, so a new player's 500
  covers High once. Smaller chips leave room for five seats. The chip meter goes to the corner because
  the space beside the player's spot is taken by her neighbors' cards.

## D-122 — Blackjack Hint: basic strategy for the table's rules
- Date: 2026-12-01
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-12-02)
- Decision: Hint shows "Basic strategy says: <move>" and lights that button, using the multi-deck
  basic-strategy chart adjusted for the table's options (spec 23 §3). The computer players use the
  same chart when they play well.
- Why: Basic strategy is the published best play and teaches the game. Measured against the engine it
  gives the textbook house edge (−0.45% with 6 decks), which also checks the engine.

## D-123 — Blackjack computer players
- Date: 2026-12-01
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-12-02)
- Decision: Skill is the chance of playing basic strategy; otherwise a bold hunch (with chance risk)
  or a careful one. Risk also sets the usual bet (1 to 4 minimum bets) and the chance of doubling it
  for a round; insurance is taken with chance (1 − skill) × 0.5 (spec 23 §5).
- Why: Players lose against the house whatever they do, so skill shows as how much they lose: about
  1.7% of their bets on Hard, 3–4% on Medium, 5% on Easy. Bold and careful hunches are the two
  common beginner mistakes (hitting everything, or never risking a bust), so Coach plays like a
  daredevil and Gus like a worrier.

## D-124 — Blackjack statistics, KardCoins, and dialogue
- Date: 2026-12-01
- Status: Accepted (chosen by the assistant; approved by the owner after play-testing, 2026-12-02)
- Decision: A Blackjack tab on My stats (sessions, rounds won, Blackjacks, biggest win, best session,
  KardCoins won or lost). The player's and the regulars' table chips are saved in the profile's own
  blackjack table, counted on the leaderboard, and returned if the app closes. Eight new dialogue
  triggers (spec 08 §Blackjack triggers) with two lines per character, 144 voiced lines, and a face
  for each; running out of chips and sitting down reuse the poker lines.
- Why: The same shape as poker's statistics and table save, so the casino's books keep working. The
  triggers are the moments people react to at a real table: a natural, a bust, a double that pays, a
  daring hit that works, the dealer busting or turning up a Blackjack.

## D-125 — Kings Corners: foundation piles can be dragged
- Date: 2026-12-01
- Status: Accepted (the owner reported the problem and asked for the pile to follow the pointer)
- Decision: A foundation pile can be dragged as well as tapped (spec 21 §7.3): the whole pile follows
  the mouse or finger, its targets glow, and dropping it on a glowing place moves it there; dropping it
  anywhere else puts it back.
- Why: Owner, 2026-12-01: "When you go to drag a stack onto another stack it doesn't show the card stack
  being dragged. It just moves the old stack to the new location after you… release… It's
  disconcerting." D-115 only made hand cards draggable, so the release was read as a tap, and a pile
  with one place to go jumped there. Dragging is what people try first, and it should look like it
  works.

## D-126 — The score panel widens to fit names
- Date: 2026-12-01
- Status: Accepted (the owner asked for it)
- Decision: On every table the score panel keeps its top-right corner and is at least 330 wide, but
  grows toward the middle to fit its longest row, up to 480 (spec 12 §2). Names are no longer cut off.
- Why: Owner, 2026-12-01: "the professor's name gets truncated due to the box not being wide enough…
  That way we don't see 'The Prof...'". Measured with "The Professor" in every row: Hearts needs 342,
  Kings Corners 349, Gin Rummy 355, Rummy 500 373; Spades, Poker, and Blackjack fit in 330 and don't
  change. Growing from the right edge keeps the corner where it was, and the widest panel still clears
  every portrait, pile, and hand (checked on screenshots of each table).

## D-127 — CI re-runs jobs that never got a machine
- Date: 2026-12-01
- Status: Accepted (the owner chose it)
- Decision: A small `retry` workflow re-runs a failed `build` run's failed jobs, at most twice, when
  every failure was a job GitHub never found a machine for (zero steps, and GitHub's "was not
  acquired by Runner" annotation). Any other failure is left alone (runtimes/electron.md §CI).
- Why: On 2026-12-01, GitHub's hosted Apple Silicon Mac runners were short ("Due to capacity
  constraints, jobs targeting macOS arm64 runners may experience longer queue times"). The Mac
  installer job was cancelled after 15 minutes without a machine on both the Blackjack PR and the
  v1.2.0 tag, and each needed a re-run by hand. The owner first asked for a short time limit on the Mac
  jobs. A job's `timeout-minutes` only counts once the job is running, so it can't shorten that wait;
  offered the alternatives, the owner chose the automatic retry. Matching GitHub's own annotation
  means a run cancelled because a newer push replaced it, or a real failure, is never retried.

## D-128 — Repository protection on GitHub
- Date: 2026-12-01
- Status: Accepted (the owner chose each item)
- Decision: Rulesets protect `main` (pull requests only, merge commits, every CI check required, no
  force-push or deletion; the admin bypass works only through a pull request) and the `v*` tags (only
  the owner creates them; none can be moved or deleted). Squash and rebase merging are off and merged
  branches are deleted. Dependabot alerts, security updates, and weekly version updates; CodeQL
  default setup; private vulnerability reporting; Actions pinned to commit SHAs (enforced); approval
  for every outside contributor's workflows. Details: spec 04 §Repository protection.
- Why: Owner, 2026-12-01: "with all the current cybersecurity alarms going on, are there things we can
  change in the repo… to be more secure and locked-down". `main` had no protection at all, so one
  leaked token or mistaken push could rewrite history or skip CI, and a moved tag could make a release
  that doesn't match its reviewed code. Nobody was alerted to vulnerable dependencies. The admin bypass
  stays usable only through a pull request, so even the owner's own token can't push around the checks.
  Tags can no longer be moved, which D-084 once did for an unpublished tag; that now needs a deliberate
  settings change.

## D-129 — App and release hardening
- Date: 2026-12-01
- Status: Accepted (the owner chose each item)
- Decision: Electron fuses lock the packaged app (no run-as-Node, NODE_OPTIONS, or inspector; only the
  integrity-checked `app.asar` loads). The app refuses every device permission, opens only `https`
  links, and ships a Content-Security-Policy without the dev server's websocket. Releases carry
  `SHA256SUMS` and GitHub build-provenance attestations. The build-only tools with advisories were
  updated (`cross-spawn`, `tar` by `npm audit fix`; `minimatch` 9 and 10 overridden to 11.0.10 in
  `package.json`), leaving `npm audit` at 0. Details: runtimes/electron.md §Process model and §CI.
- Why: The fuses stop the installed, trusted FreeKards program from being used to run someone else's
  code, a common way malware hides. Checksums and attestations let anyone confirm an installer is the
  one CI built, which matters more while the installers are unsigned (Q3). The tools with advisories
  only run at build time, but they run on our build machines; minimatch 11 keeps the same API, and the
  Mac universal build (its only user) is checked by CI's Mac jobs.

## D-130 — Standard repository files
- Date: 2026-12-01
- Status: Accepted (the owner chose it)
- Decision: Add `CHANGELOG.md` (all releases so far, from their "What's new" notes, and kept up as part
  of cutting a release), `CONTRIBUTING.md`, issue forms (bug report asking for the version and
  computer; idea), and a pull request template matching spec 04 §Git step 3 (spec 04 §Repository
  files). `SECURITY.md` came with D-128.
- Why: Owner, 2026-12-01: "what other changes and/or reorganizations… would help us make this
  repository cleaner or more organized and make it a model of what a good well-thought-out repository
  should be?" These are the files people and GitHub look for first. A bug report that always says
  which version and which kind of computer saves a round of questions, and the release history now
  lives in the repository, not only on GitHub's release pages.

## D-131 — Code organized by game, with shared pieces shared
- Date: 2026-12-01
- Status: Accepted (the owner chose it)
- Decision: Each game's setup screen and the code that starts its table live together in
  `src/renderer/games/<game>.ts`. `app.ts` holds what they share (the stage, the current table, the
  way back to the menu, demo options, the guest profile), `main-menu.ts` the menu, and `main.ts` only
  the player screens and the routing of demo hashes. Poker and blackjack move chips through one table
  bank (`casino/table-bank.ts`) and show one `ChipMeter`. The shared layout module is
  `layout/table.ts`, and spec 12 is `12-screens-and-table.md`, since both now describe what every
  table shares (runtimes/electron.md §Source tree).
- Why: Owner, 2026-12-01, asking for a repository that is "a model of what a good well-thought-out
  repository should be". `main.ts` (694 lines) and `screens.ts` (735) had grown a section per game, so
  adding a game meant editing both; now it means adding one file and one line to the route list. The
  two banks and the two chip meters were copies, which had already drifted apart once (blackjack's
  regulars could top up, poker's couldn't). The names said "hearts" for things every game uses. No
  behavior changed: every test passes and every screen was checked in screenshots.

## D-132 — Spec and test housekeeping: a decision index, a session log, tests by area, screen tests
- Date: 2026-12-01
- Status: Accepted (the owner chose it)
- Decision: `02-decisions.md` opens with an index of every decision (number, title, and a mark for
  Proposed or Superseded ones), linked to the entries. The roadmap's "Where we left off" keeps only the
  latest session; earlier ones move to `spec/session-log.md`, newest first, and the R-items are in
  number order. `tests/repo/spec.test.ts` fails if the index doesn't match the entries (or a number
  is skipped), or if `spec/README.md` doesn't list a spec document.
  The tests move into folders that mirror the source (`tests/logic/<area>/`), checks on files and
  configuration go to `tests/repo/`, and new screen tests in `tests/renderer/` build the main menu and
  setup screens in a simulated page (happy-dom 21.0.4, MIT, dev only) and tap through their rules.
- Why: Owner, 2026-12-01, on making the repository a model of good organization. The decision log
  (1,600 lines) had no way in but scrolling, and the roadmap, meant as the to-do list, had become
  mostly a diary. A test keeps the index honest, so it can't silently go stale. A flat folder of 38
  test files is hard to find your way in, and until now the screens were checked only by eye.

## D-133 — Biome for linting and formatting, enforced in CI
- Date: 2026-12-01
- Status: Accepted (the owner chose lint and format checks; the tool chosen by the assistant)
- Decision: Biome 2.6.7 (MIT or Apache-2.0, dev only) lints and formats `src/`, `tests/`, `scripts/`,
  and the root configs (`biome.json`): 2-space indents, lines up to 140, single quotes, semicolons,
  trailing commas. The linter uses Biome's recommended rules except four that clash with deliberate
  conventions: non-null `!` after indexed access (required by `noUncheckedIndexedAccess`), bracket
  access for index signatures, `return f()` in functions returning nothing, and CSS selector order.
  `.editorconfig` matches it for other files. `npm run lint` and `npm run format:check` run in the CI
  `check` job and in the commit gate (spec 04 §Commit gate). The whole codebase was reformatted once,
  in a commit of its own.
- Why: The owner chose "ESLint + Prettier + .editorconfig, enforced in CI" (2026-12-01). ESLint's
  TypeScript support (typescript-eslint 8.74) only works with TypeScript below 6.1, and the project
  uses TypeScript 7, so ESLint couldn't check the code properly. Biome does the same two jobs in one
  tool with its own TypeScript parser, so it doesn't depend on the TypeScript version, and it adds a
  single dev dependency instead of five. Its first run found real clean-ups: 32 unused imports, unused
  variables and parameters, an unused field, built-in names shadowed, and comma expressions. The
  2.6.7 release was chosen because the latest (2.6.9) was under two weeks old.

## D-134 — Dependabot PRs get their SBOMs regenerated by hand; a website script fix
- Date: 2026-12-01
- Status: Accepted (the owner asked for it)
- Decision: A Dependabot npm PR is finished by checking out its branch, running `npm ci` and
  `npm run licenses`, and pushing the regenerated SBOMs (spec 04 §Repository protection); obsolete ones
  are closed. The website's download hint inserts its sentence as text, not HTML (`site/site.js`).
- Why: The first two Dependabot PRs failed CI at "SBOMs must match the committed versions", as
  designed: the SBOMs record exact versions and hashes, and regenerating them is also when the new
  versions' licenses are checked. Automating it would mean giving Dependabot's runs write access,
  which the hardening (D-128) avoids. CodeQL flagged the hint as possible cross-site scripting; its text
  comes from our own page, but inserting text instead of HTML removes the risk for good.

## D-135 — Install steps under the website's suggested download
- Date: 2026-12-02
- Status: Accepted (the owner asked for it)
- Decision: When the website's big download button suggests an installer, the steps that installer
  needs are shown in a panel right under the button: the SmartScreen steps for Windows (D-068) and
  the macOS 13 minimum and "Open Anyway" steps for the Mac (D-119). The text is not written twice: each
  download group marks its install-steps hint with `data-steps`, and `site/site.js` copies the
  suggested group's marked hints into `#hero-steps`. The Windows "System type" tip is split into its
  own hint and stays only in the download list. A suggestion with no marked hint (the Linux .deb)
  shows no panel; so does the "See the downloads" fallback. Without JavaScript the panel stays
  hidden, and the button jumps to the download list, where the steps are. A screen test
  (`tests/renderer/website.test.ts`) runs the page script as Windows, Mac, and Linux visitors.
- Why: Owner, 2026-12-02: Mac users who used the download button at the top of the page never
  scrolled down to the download list, so they missed the Mac's "Open Anyway" steps. "Whenever we
  display a download link dynamically at the top of the page, and that link has special instructions
  (like Windows and Mac app protection bypass instructions, etc.) we should display those
  instructions under that download button so they are aware of them." Copying the marked hints keeps
  one copy of each set of steps, so a later change to them reaches both places.

## D-136 — v1.2.1: a security release, with checksums linked on the website
- Date: 2026-12-02
- Status: Accepted (the owner asked for the release; the version number chosen by the assistant)
- Decision: Release **v1.2.1**, the first with `SHA256SUMS` and build-provenance attestations
  (D-129), along with the app hardening, Electron 45.5.0, and the website's install steps (D-135).
  The website's download list gets a "Checking a download" group linking the latest release's
  `SHA256SUMS` and the attestations (SECURITY.md); like the Mac group, it is hidden for a release
  without the file, so the site keeps building from v1.2.0 until v1.2.1 is published. `SECURITY.md`
  shows how to check a checksum on Windows, Mac, and Linux, and the README points to it.
- Why: Owner, 2026-12-02: "prepare a new release because I want to make the new SHA256 sums we added
  as part of our security hardening also show up properly for people as well." The checksums are made
  only by a tag build, and v1.2.0 was built before D-129, so the latest release has none. A patch
  number fits: no new games or features, only hardening and fixes to how downloads are presented.

## D-137 — Tag releases on a commit the website wasn't deployed from
- Date: 2026-12-03
- Status: Accepted (a process fix chosen by the assistant after the v1.2.1 website deploy did nothing)
- Decision: When a session changed the website, its version bump goes in a release PR of its own,
  and the tag goes on that PR's merge commit (runtimes/electron.md §How to cut a release). If a
  release's redeploy is skipped anyway, a new commit on `main` and a manual run of the `pages`
  workflow put it right (spec 22 §6).
- Why: v1.2.1's version bump rode in the same PR as the website changes (PR #28). Its merge commit
  deployed the site on push while v1.2.0 was still the latest release, then the release, tagged on
  that same commit, deployed again. GitHub Pages names each deployment after its commit
  (`pages_build_version`, set from the commit by `actions/deploy-pages`), so the second deploy kept
  the first and reported success: the live page still had v1.2.0 written in. The Pages action can't
  be given another name for a deployment, and writing our own deploy step would mean handling the
  OIDC token ourselves, which costs more than keeping the release commit separate (as v1.2.0 already
  was, PR #22). This commit is itself the new commit on `main` that redeploys v1.2.1.

## D-138 — Kings Corners: no draw needed after playing a card
- Date: 2026-12-06
- Status: Accepted (the owner asked for the option, when it applies, its default, and a button to end
  the turn; the assistant chose the row's wording, the prompts, and the computer player's habit)
- Decision: A new Kings Corners setup row, **Draw after playing** (Optional | Required), shown only
  with **Draw: End of turn**. **Optional** is the default: a player who has played at least one card
  from their hand this turn may end it without drawing; one who played nothing (pile moves don't
  count) still draws. **Required** keeps the sources' rule. On the table, a **Done with turn** button
  appears beside **Draw a card** once a card has been played (spec 21 §3, §7.1, §7.3). The computer
  player skips the optional draw, but a weaker one sometimes draws anyway (chance 0.3 × (1 − skill),
  spec 21 §6). Profiles keep the choice (`mustDraw`, false when missing), and the in-app rules
  describe it. The Kings setup panel's rows sit closer together so the extra row still fits a 3:2
  screen (spec 21 §7.1). The setup screens' hidden rows now really hide (`.setup-row[hidden]`), which also
  makes Blackjack's **Who** row disappear with **Just me**, as spec 23 §4.1 already said.
- Why: Owner, 2026-12-06: "we need to modify the rules on the Kings Corners game to allow for a game
  option where players are not required to pick up a card if they laid down at least one card from
  their hand during their turn. this will only be applicable to games where the user has chosen the
  "draw at end of turn" option, and should be the default behavior when that option is chosen. This
  will most likely require some kind of additional method for the user to indicate they are done with
  their turn, maybe a "Done With Turn" button that displays once they have played at least one card
  during that turn?" A drawn card is one more to get rid of, so skipping it is always the better play;
  a weaker player taking it now and then keeps Easy feeling different from Hard. With the draw optional,
  hands last longer (spec 21 §6 has the measurements). The label **Required** mirrors **Must be
  played** on the row below.

## D-139 — v1.3.0: the Kings Corners optional draw
- Date: 2026-12-06
- Status: Accepted (the owner asked for the release; the version number chosen by the assistant)
- Decision: Release **v1.3.0** with the Kings Corners **Draw after playing** option (D-138) and the
  Blackjack setup's Who row hiding with Just me. The version bump rides in the session PR, and the tag
  goes on its merge commit: the session didn't change the website, so D-137's separate release PR isn't
  needed.
- Why: Owner, 2026-12-06: "go ahead and merge the PR and generate a new release". A new setup option
  is new functionality, so the minor number goes up (Semantic Versioning), not the patch number.

## D-140 — Dependabot tar alerts: the build tools' tar updated, then overridden to 8
- Date: 2026-12-06
- Status: Accepted (the owner approved the remediation plan)
- Decision: Fourteen Dependabot alerts were open against `tar` 7.5.21, a build-only dependency of
  `electron-builder` 26 (`app-builder-lib`, and `node-gyp` under `@electron/rebuild`). The lockfile
  moves to `tar` **7.5.24**, the newest 7.x, which `electron-builder` already allows and which fixes
  GHSA-ph3c-p786-j4rp. The other thirteen are fixed only in `tar` 8, a new API, so `package.json`
  then **overrides `tar` to 8.1.3** for every package. The calls the build actually makes still work in
  8: `electron-builder` unpacks its downloaded tools with `tar.extract({ file, cwd, strip })`, unchanged.
  Its `tar.create` is only for `.tar.*` targets, which we don't build, and `node-gyp`'s stream-style
  extract (gone in 8) only runs to rebuild native modules, which FreeKards has none of. A local Linux
  build with an empty tool cache, and CI's five installers and Mac launch tests, check it. The owner
  installed the CI-built Windows ARM and Linux x64 installers from PR #31 and both work (2026-12-06);
  a Mac test by someone else is still to come, assumed fine meanwhile. `tar` 8 has
  the same BlueOak-1.0.0 license and no dependencies, so `chownr`, `minipass`, `minizlib`,
  `@isaacs/fs-minipass`, and `yallist` leave the build tree. When `electron-builder` moves to `tar` 8
  itself (version 27, R-015), the override comes out.
- Why: Owner, 2026-12-06: "please look at the dependabot alerts and show me a remediation plan", then
  "yes, please do all 4". Nothing in the shipped app uses `tar`; it runs only on build machines, where
  `electron-builder` unpacks the tool archives it downloads, so the risk is a tampered upstream
  archive. Updating within 7.x changes no API and is the safe first step. The override is riskier (it
  swaps the API under the build tools), so it went last, was checked by building, and is easy to drop:
  if a build breaks, removing the override returns to 7.5.24, and the remaining alerts would be
  dismissed like D-141's.

## D-141 — A build-only glob alert dismissed until electron-builder 27
- Date: 2026-12-06
- Status: Accepted (the owner approved the remediation plan)
- Decision: Dependabot alert #21 (`glob` ≤ 14.0.5, GHSA-c6wh-w8c3-cv3g) is **dismissed on GitHub as
  "tolerable risk"**, with the reason written in the dismissal. `glob` 7.2.3 comes from `@electron/asar`
  3.4.1, which `electron-builder` 26 pins exactly, and from an old `rimraf` under
  `electron-winstaller`. The fix is in `glob` 14, which drops the callback API `@electron/asar` 3
  uses, so it can't be overridden. The real fix is moving to **`electron-builder` 27** (which uses
  `@electron/asar` 4 and `tar` 8) once it is stable: roadmap R-015. A build-tool alert that can't be
  fixed or overridden is handled the same way: dismissed with its reason, and tracked in the roadmap
  (runtimes/electron.md §Licensing and SBOM).
- Why: The flaw needs an absolute `ignore` pattern while the folder path contains braces; our builds
  pass neither, and `glob` never ships in the app. Leaving the alert open would hide new alerts among
  ones nobody can act on.

## D-142 — Rearranging the hand: drag a card along it, Sort puts it back
- Date: 2026-12-10
- Status: Accepted (the owner asked the assistant to make the choices, play-tested them, and accepted
  them all on 2026-12-10)
- Decision: The player can put the cards in their hand in any order (spec 16 §2.1, R-016):
  - **Where:** every game in which the player holds a hand: Hearts, Spades, Gin Rummy, Rummy 500,
    Kings Corners, and Five-Card Draw. Not Blackjack or solitaire.
  - **How:** drag a card sideways along the hand and let go. While it is held low (less than the
    105 units that play a dragged card), the other cards slide apart (120 ms) to show the slot it
    would land in, the one whose center is nearest the card's. Drags that play a card (up to the
    trick, onto a Kings pile, onto the rummy discard pile) work as before and take precedence.
  - **When:** any time after the deal, on the player's turn or not. Taps are unchanged; a press that
    already acted (Instant, or Quick while choosing cards) and only selected the card is undone when
    it turns into a drag.
  - **New cards** go next to the card they would follow in the automatic order (just after the
    nearest earlier card in that order, wherever it now is); departed cards drop out.
  - **Lasts** for the current hand. A new deal, or a new Card order setting, re-sorts the hand.
  - A **Sort** button (rummy: the Arrange button, D-143) appears only while the hand is in the
    player's own order, above the "You" plate (Spades: above the bid badge; poker: left of the plate).
  - The order logic is engine-neutral (`hand-order` in the core logic, spec 10 §1), so another
    runtime places cards the same way.
- Why: Owner, 2026-12-10: "I have a request to allow users to freely rearrange their cards to suit
  their own personal ordering. Let's go build that functionality into as many of the games as
  possible." Sideways dragging is the gesture players expect from physical cards and most card apps,
  and it doesn't collide with the existing gestures: tap stays tap, and dragging up still plays.
  Blackjack is left out because its hands are short rows dealt one card at a time, where the deal
  order is the information (and split hands are separate rows); solitaire has no hand.
  Inserting new cards beside their natural neighbours keeps a passed or drawn card where the player
  would look for it, without undoing their arrangement. Keeping the order for one hand only (rather
  than saving a preferred suit order) is the simplest reading of the request; a saved suit order
  could be added later as a setting. A Sort button that appears only when needed keeps the table
  uncluttered and gives a one-tap way back.

## D-143 — Rummy: the player's own order is a fourth Arrange view, Mine
- Date: 2026-12-10
- Status: Accepted (with D-142)
- Decision: In Gin Rummy and Rummy 500, rearranging the hand switches the Arrange button to a fourth
  view, **Mine** (spec 18 §4.3): the hand as one row in the player's order. The button then cycles
  Melds → Suit → Rank → Mine → Melds, with Mine included only while the player has an order of their
  own. While a card is dragged in a grouped view, the groups stay put until the card is over a
  different place; then the hand closes into one row for the rest of the drag. A new deal goes back to
  the view the player had before Mine.
- Why: The rummy games already have a button for "how my hand is shown", so a separate Sort button
  would be a second control for the same job. Making the player's order one of the views keeps their
  arrangement a tap away while they peek at Melds. One row (no group gaps) is used because the
  player's own order has no groups the game could know about. Waiting until the card leaves its place
  before regrouping means the common drag, straight up to the discard pile, doesn't shuffle the hand.

## D-144 — The CI agent may merge on the owner's quoted OK
- Date: 2026-12-10
- Status: Accepted (the owner asked for it: "We should allow gh pr merge in the ci code as long as I
  give the OK")
- Decision: `.claude/settings.json` allows the one command `FREEKARDS_CI_AGENT=1 gh pr merge …`, so
  Claude Code's auto-mode permission check no longer refuses the `ci-shipper` agent's merge. The OK
  stays with the owner: the main session hands a merge to a new `ci-shipper` task only when the owner
  asks for it, and the task quotes the owner's words. The agent merges only with that quote, after
  every check has passed (spec 04 §CI hand-off item 7). A new action, `merge`, covers a PR that is
  already pushed. The guard hook (D-101) now lets `gh pr merge` through only for the `ci-shipper`
  agent itself, not for any command carrying the marker, so the main session still cannot merge.
- Why: On PR #34 the owner said "merge it once CI is green", but the merge was refused twice by the
  auto-mode check, which sees only the agent's task and treated a merge relayed by another agent as
  skipping the owner's review. An allow rule for exactly the agent's marked merge command removes
  that block without opening any other command; the owner's quoted words in the task keep the merge
  tied to the owner's OK.

## D-145 — .nvmrc pins an exact Node version
- Date: 2026-12-10
- Status: Accepted (chosen by the assistant to get PR #34's CI green, as part of the merge the owner
  asked for)
- Decision: `.nvmrc` names an exact Node version, `26.15.0` (npm 11.21.3), instead of the major
  version `26`. CI's setup-node and the dev machine's `nvm use` both read it. Updating Node is a
  deliberate commit that also regenerates the SBOMs (spec runtimes/electron.md, Developer toolchain).
- Why: With `26`, setup-node uses whichever Node 26 the runner image has cached, or downloads the
  newest. On PR #34 the check job got 26.14.0 on one run and 26.13.1 on the next, while installer
  jobs downloaded 26.15.0. The SBOMs record the npm version, so the "SBOMs must match" step failed
  whenever the runner's npm differed from the one that generated the committed files. An exact
  version makes every run use the same Node and npm.

## D-146 — v1.4.0: rearranging the hand
- Date: 2026-12-10
- Status: Accepted (the owner asked for the release; the version number chosen by the assistant)
- Decision: Release **v1.4.0** with hand rearranging (D-142, D-143), Electron 45.6.1, and the build
  tools' updates since v1.3.0 (D-140, D-141, PR #35). The version bump goes in a release PR of its
  own, and the tag goes on that PR's merge commit (D-137), because PR #35 changed `pages.yml` and so
  already redeployed the website while v1.3.0 was the latest release.
- Why: Owner, 2026-12-10: "let's go ahead and cut a new release now". Rearranging the hand is new
  functionality, so the minor number goes up (Semantic Versioning).

## D-147 — Kings Corners: Undo takes back the player's moves this turn
- Date: 2026-12-14
- Status: Accepted (the owner set the rule: undo during the player's own turn, only that turn's plays;
  the details below were chosen by the assistant, and the owner play-tested and accepted them all on
  2026-12-14: "this works perfectly and the choices are all good")
- Decision: In Kings Corners the player can take back what they did on their turn (spec 21 §7.3,
  R-017):
  - **What:** every card the player played from their hand **and every pile they moved** this turn,
    one at a time, newest first, as many as they made. Each Undo puts the table back exactly as it was
    before that move: the card returns to the hand (to its old place, if the player had arranged the
    hand, D-142), the piles, the score panel's card count, the "played a card this turn" state (so
    **Done with turn** disappears again once nothing played is left), and the Kings-cornered count in
    the statistics.
  - **Not undone:** drawing a card (it ends the turn, or with Draw: Start of turn it was taken for the
    player before they could move, and it shows a card that was hidden); going out (the hand is over
    at once, spec 21 §4); ending the turn. Once the turn passes, nothing from it can be undone, and
    the next turn starts with nothing to undo.
  - **The button:** **Undo**, in the action bar after the other buttons, styled as a secondary button
    (panel colour, not gold), shown only while there is something to undo. It works while a card or
    pile is lifted (the lift is dropped first), but not in the middle of a drag. Sound: `card.select`
    (as Solitaire's Undo); the cards fly back at the play speed. No dialogue line is said.
  - **Engine-neutral shape:** the rules engine is unchanged. The table keeps the game state from
    before each of the player's plays and moves (the state is plain data, spec 10 §4) and restores the
    newest one; the list is emptied when the player's turn starts (after a start-of-turn draw) and
    when it ends.
- Why: Owner, 2026-12-14: "While it's the player's turn, they should be able to undo the card plays
  they have made. Once they complete their turn they can no longer undo the plays they have made
  during that turn". Moving a pile is part of the same plan of play (it is usually done to free a space
  for a card), so leaving it out would make some plays impossible to take back cleanly; nothing hidden
  is revealed by undoing either. One step at a time matches Solitaire's Undo (D-104) and lets the
  player keep the good part of a turn. A draw stays final because it reveals a card from the stock.
  A secondary button that appears only when useful keeps the bar quiet, and at 3:2 the widest bar
  (prompt, Draw a card, Done with turn, Undo) still fits with room to spare. No computer-player
  comment, because new lines would all need voicing, and the comment a corner King prompted is
  harmless if the King is taken back.

## D-148 — v1.4.1: Undo in Kings Corners
- Date: 2026-12-14
- Status: Accepted (the owner asked for the release and chose the version number)
- Decision: Release **v1.4.1** with Undo in Kings Corners (D-147). The version bump goes in a release
  PR of its own, and the tag goes on that PR's merge commit, as for v1.4.0 (D-146). PR #37 did not
  change `site/` or `pages.yml`, so D-137 doesn't require the separate PR; it is kept separate anyway,
  so the tag lands on a merge that holds exactly the released version.
- Why: Owner, 2026-12-14: "Let's make it 1.4.1 and build the new release". Semantic Versioning would
  usually raise the minor number for a new feature (as D-146 did); the owner chose a patch number,
  since Undo is a small addition to one game.

## D-149 — README badges
- Date: 2026-12-17
- Status: Accepted (the owner chose it)
- Decision: A row of badges goes under the README's title: **CI** (the `build.yml` workflow's status on
  `main`, linking to its runs), **License: MIT** (linking to `LICENSE`), **Latest release** (from
  shields.io, which reads the newest published release, so it needs no edit when a release is cut;
  linking to the latest release), and a fixed one, **Platforms: Windows | macOS | Linux** (x64 and
  ARM64 are named in the README's first sentence). No "status" badge: the app is past 1.0, and the
  release badge says more. OpenSSF Scorecard and Best Practices badges are left out for now;
  Scorecard would need a new workflow and action of its own (spec 09 §6).
- Why: Owner, 2026-12-17, after seeing them in another project: "yes, add those four badges". They
  tell a visitor to the repository at a glance that the build passes, the license, the current
  version, and where it runs. The badge images come from GitHub and shields.io and appear only on
  the repository page, never in the app.
