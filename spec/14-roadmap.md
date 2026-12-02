# 14 — Roadmap and Enhancement Backlog

This is the project's to-do list: features that have been asked for but not built yet. Each item has
an id (`R-NNN`), status, origin, and the details known so far. When work on an item starts, its
design decisions go into `02-decisions.md` and the relevant spec documents. Here the item is then
marked **In progress** or **Done**, with links. Items are refined as the game grows, and the
original request wording is kept.

Status values: **Idea** (captured, not designed) · **Planned** (designed, scheduled) ·
**In progress** · **Done**.

## Where we left off (updated at the end of each working session)
**2026-12-01 (twelfth session):** Branch `session/2026-12-01-blackjack`. The owner asked to add
**Blackjack** and chose its shape (D-120): a house dealer with 0 to 4 regulars at the table, bets made
by tapping chips, a Hint button, and the standard rules with decks, soft 17, and surrender as setup
options. The assistant chose the rest (D-121 to D-124, Proposed): stakes like poker's, a curved
five-spot table, basic strategy for the Hint and the computer players, a Blackjack stats tab, and 144
new voiced lines (spec 23). Blackjack replaces "coming soon" on the main menu. Waiting on the owner:
play-test, confirm or change D-121 to D-124, and say when to push.
The owner then had Kings Corners piles made draggable (D-125) and the score panel widened to fit
long names (D-126), and asked to push, merge once CI was green, and release **v1.2.0**. On
`session/2026-12-01-release-1.2.0` the version is bumped and the README and website updated (Blackjack
added, with a new screenshot and a fresh main-menu image); the site changes go live when this merges,
alongside the release. After the merge, the merge commit is tagged `v1.2.0`, CI builds the draft
release, and its notes get a "What's new in v1.2.0" section; the owner publishes it.
**v1.2.0 was published on 2026-12-01**, after GitHub's Mac runners ran short twice (both re-run; a
`retry` workflow now does that by itself, D-127). The owner then asked for a security review and a
tidier repository and chose every recommendation: GitHub protection settings (D-128), app and release
hardening (D-129), standard repository files (D-130), and the code, spec, test, and lint clean-ups
that follow (D-131 onward), on `session/2026-12-01-mac-retry`.

**2026-11-30 (eleventh session):** v0.5.0 (Kings Corners) was published on 2026-11-30. The owner asked
for a **website** for freekards.org, hosted on GitHub Pages, in the game's look, with links to the
latest release's installers (R-013). A demo was built and approved. Because GitHub's "latest release"
skips pre-releases, the owner chose to make the next release **v1.0.0**, the first full release
(D-117). Plan: (1) bump to 1.0.0 on `session/2026-11-30-release-1.0.0`, merge, tag `v1.0.0`, and the
owner publishes the draft; (2) push the website (D-118, spec 22, branch `session/2026-11-30-website`);
(3) point the owner's redirect.pizza redirects for freekards.org at the Pages address,
`https://richarddlarson.github.io/freekards/`. All three are done: v1.0.0 was published on
2026-11-30, the website was merged as PR #18 and is live, and freekards.org and www.freekards.org now
redirect to it. The owner then confirmed the Kings Corners choices after play-testing (D-114 to D-116
Accepted).
Then the owner asked for **Mac versions** (R-014) and chose the recommended options: one universal
`.dmg`, signed ad hoc, with the Mac menu bar, quit on close, and an Apple-grid icon (D-119). Built on
`session/2026-11-30-kings-accepted`; PR #19's first Mac build came out unsigned, because
electron-builder skips signing on pull requests, so the Mac build now forces the ad-hoc signature
there too. CI's launch tests then passed on Apple Silicon and Intel. The owner merged PR #19 and asked
for **v1.1.0** with the Mac build: on `session/2026-11-30-release-1.1.0` the version is bumped and the
README updated. After the merge, the merge commit is tagged `v1.1.0`, CI builds the draft release, and
its notes get a "What's new in v1.1.0" section; the owner publishes it, which also puts the Mac
download on the website. Waiting on the owner: merge, publish, and a real-Mac test.

**2026-11-28 (eighth session):** Branch `session/2026-11-28-ci-agents-and-solitaire`. First, pushes,
merges, and CI waits now run in the background `ci-shipper` agent, guarded by a project hook (D-101,
`04-process.md` §CI hand-off). Then **Solitaire** (R-002): the owner chose Klondike, FreeCell, Spider,
Pyramid, and Golf, Klondike draw 1 or 3 as the player's choice, KardCoins, and a commentator that a
setting can turn off (D-102, answering Q7). The assistant made the other choices (D-103 to D-106,
Proposed): one engine for all five games, Hint / No more moves / Finish / unlimited Undo, a table with
a bottom bar, payouts by variant, per-variant stats, and 114 new voiced commentator lines (spec 20).
Then a win celebration: five were tried, and the owner chose **suit fireworks** as the most
FreeKards' own (D-107, spec 20 §8.5). Merged as PR #13.

**2026-11-29 (tenth session):** Branch `session/2026-11-29-kings-corners`. The owner asked to add
**Kings Corners**. The assistant looked up the rules (Pagat, Wikipedia, Bicycle); they agree except on
when to draw and whether playable cards must be played, and the owner made both setup options and
chose the name (D-113, spec 21). The assistant chose the rest (D-114 to D-116, since Accepted): a greedy
computer player tuned to Gin Rummy's skill spread, a 3 × 3 cross of fanned piles with glowing targets,
2 to 4 players, games to 25, 50, or one hand, KardCoins by place and table size, stats, and 144 new
voiced lines. The other variants are noted for later (R-012, spec 21 §10). The PR's installers were
built for testing, and it was merged as PR #15 (c647f43). Then the owner asked for a release: on
`session/2026-11-29-release-0.5.0` the version is bumped to **0.5.0** and the README updated. After
the merge, the merge commit is tagged `v0.5.0`, CI builds the draft pre-release, and its notes get a
"What's new in v0.5.0" section; the owner publishes it. Waiting on the owner: merge, publish, and
confirm or change D-114 to D-116.

**2026-11-28 (ninth session):** Branch `session/2026-11-28-solitaire-drag-highlight`. The owner asked
for a **Highlight matches** option: while dragging, the card a dragged card can go on glows (D-108,
Proposed details: setup screen, Off by default, pulsing white). The owner heard "hm" and "hmph" read
out as letters, so vowel-less words are now respelled for the speech engine (D-109). Then **cartoon
portraits**: drawn in code as original art; Gus was drawn in three styles and the owner chose the
inked one (D-110, spec 07 §Character portraits); the other five followed in the same style (D-111,
Proposed). Then **faces in play** (D-112, Proposed): surprised, sad, thinking, and a blink were added,
and the characters react to every game moment, think on their turn, and blink. The owner approved
the graphics and asked for a release: the version is bumped to **0.4.0** and the README updated on
this branch. After the merge, the merge commit is tagged `v0.4.0`, CI builds the draft pre-release,
and its notes get a "What's new in v0.4.0" section; the owner publishes it. **v0.4.0 was published as
a pre-release on 2026-11-29.** Waiting on the owner: play-test, and confirm or change D-103 to D-106, D-108, and D-111 to D-112.

**2026-11-28 (seventh session):** Branch `session/2026-11-28-android-roadmap`. **v0.3.0 was published as a
pre-release on 2026-11-28** (PR #11 merged as 2e8e0b8). The owner asked what an Android tablet version
sideloaded as an APK would take. The findings are recorded as **R-011** (recommended: a new Capacitor
runtime around the existing renderer), with open questions Q21–Q23. The owner said not to start it yet.

**2026-11-27/28 (sixth session):** Branch `session/2026-11-27-poker`, pushed for review as a PR. The owner
asked for Five-Card Draw poker played for KardCoins, with chips, chip sounds and animations, and the
computer characters as casino "regulars" with their own coins (R-010), and asked the assistant to
make every choice and list them. Built: shared poker logic (hand ranking, pots, fixed-limit betting)
and the Five-Card Draw engine and computer players (spec 19, D-088, D-089); the regulars' balances,
background rounds, and poker buy-ins and cash-outs (spec 15 §6, D-090); generated chips and Kenney chip
sounds (D-091); the setup screen, table, Poker stats tab, and Casino regulars leaderboard (D-092);
222 voiced poker lines (D-093). All marked Proposed. After play-testing, the owner asked for bigger
chips (D-094), stacks that build up when players sit down (D-095), much lower stakes (D-096),
visible chip flights (D-097, which also fixed flying piles drawn empty), and a large chip meter with a
low-chips warning (D-098). He also asked to center the pause menu (D-099, bubbles silenced while
paused) and reported a Hearts game that went on past 100; it was a tie for lowest, so the results
dialog now explains it (D-100). The owner play-tested poker and called it
"excellent", then asked to prepare the next release: the version is bumped to **0.3.0** and the README
updated on this branch (PR #11). After the merge, the merge commit is tagged `v0.3.0`, CI builds the
draft pre-release, and its notes get a "What's new in v0.3.0" section. Waiting on the owner: merge the PR, and confirm the Proposed decisions (D-086 to D-093,
D-095, D-098) after more play; the felt texture on the tablet is still to check.

**2026-11-27 (fifth session):** Merged as PR #10. The Gin Rummy
discard prompt now says "Lowest deadwood after discard: N" (D-085). The table felt has a subtle
generated texture, and a new **Table color** setting offers Green, Blue, Burgundy, Gold, and Amber
(R-009, D-086, marked Proposed). The owner liked the colors, but on his 4K monitor the texture
vanished, so it was redone with a coarser grain plus faint fibers that hold up at any resolution
(D-087, Proposed). Waiting on the owner: check the new texture on the 4K monitor and the tablet.

**Earlier, 2026-11-25 (fourth session):** Spades is merged (PR #4); the owner asked to hold v0.2.0 for now.
PR #5 (merged) added **Gin Rummy** and **Rummy 500** for two players (spec 18,
D-076 to D-081): a shared melds module, both rules engines, computer players tuned by simulation, 204
new voiced lines, stats and KardCoins, setup screens, and a new 2-player table, on a table base class
now shared by every game. My stats now has a tab per game. The owner asked the assistant to make every
choice and list them for review. After seeing them he asked for a **Rules screen** for every game
(R-008, D-082): a **?** button on each table, Rules in the pause menu and on each setup screen, with
the text in `spec/content/rules/`. It also fixed a gray line on the app icon's edges (D-083). The owner
approved every decision (D-076 to D-082), and the merged session branches were deleted. He then
asked to cut **v0.2.0** (Spades, Gin Rummy, Rummy 500, the Rules screens, and the 8s and icon fixes):
the version is bumped on `session/2026-11-25-release-0.2.0`, then the merge is tagged `v0.2.0` and CI
builds a draft pre-release. The first tag build timed out on a slow test, so the unpublished tag was
moved after a fix (D-084). The release notes start with a "What's new in v0.2.0" section, and the
README describes the current release (both are now release steps). **v0.2.0 was published as a
pre-release on 2026-11-27.** Waiting on the owner:
1. Still open from before: confirm that profiles and coins persist in the **installed** app across
   restarts, and the play-tester's feedback on Settings (R-005), bigger cards (R-006), and the
   Rounded deck (R-007).
2. Next options: code signing (Q3, D-068), the next game (R-002: Blackjack, Poker, or Solitaire), or
   KardCoin spending (R-001 part 4).

---

## R-001 — Player profiles, statistics, KardCoins, and avatars
- **Status:** In progress. Parts 1–3 (profiles, stats, KardCoins earning) were built 2026-11-24;
  see `15-profiles-and-coins.md` and D-049 to D-052. Part 4 (spending, avatars) is still an Idea.
- **Requested:** 2026-11-24, by the owner
- **Request (original wording):** "I want users to be able to set up their own profile so that as they
  play more and more games they can see their stats as well as maybe we can add some kind of currency
  to the game so that when they win they get a certain amount of it. That currency (maybe call it
  KardCoins?) adds up as they win non-betting games, and then they can use it to bet on betting games
  like Poker. Eventually we can have them "spend" it to upgrade their experience in various ways,
  maybe by allowing them to choose an avatar and then buy outfits and/or accessories etc. for it.
  This idea will be fleshed out better as we build more of the game out."
- **Parts, in likely build order:**
  1. **Profiles:** one or more local player profiles (name, and later an avatar). Pick a profile at
     launch or on the menu. Settings and saved games belong to a profile.
  2. **Statistics** per profile and per game: games played, won, and lost; win rate; streaks; and
     game-specific records (Hearts: moons shot, Queens taken, best and worst score).
  3. **KardCoins** (working name): a per-profile balance. Winning **non-betting** games (Hearts,
     Spades, Rummy 500, Gin, Solitaire) earns coins. **Betting** games (Poker, Blackjack) are played
     with coins as stakes.
  4. **Spending coins:** an avatar with outfits and accessories bought with coins, and perhaps other
     cosmetic upgrades (table felts, card backs, themes).
- **Constraints already known:**
  - **Play money only.** KardCoins can never be bought with real money, exchanged, or cashed out:
    no purchases, ads, or real-world value. This keeps the game a free open-source game, not a
    gambling or monetized product.
  - **Offline and local.** Profiles, stats, and coins live on the device (D-034's user-data folder).
    There are no accounts or servers.
  - **Name check:** search "KardCoins" for trademarks before it's final, as was done for FreeKards
    (D-033).
- **Open questions (to answer when it's designed):** how coins are earned (flat amount per win,
  scaled by difficulty, bonuses for moon shots), starting balance, what happens at zero coins
  (a daily refill?), whether profiles have PINs, and the avatar art source and style (it must meet
  D-014).

## R-005 — Settings page, from play-testing
- **Status:** In progress. The Settings panel with Card order, Card response (with drag to play), and
  Game speed was built 2026-11-24; see `16-settings.md` and D-053 to D-056. More settings will be
  added as play-testing continues.
- **Requested:** 2026-11-24, by the owner, passing on his wife's feedback after her first Hearts game
- **Request (original wording):** "(1) We need to create a settings page to add user-specific
  settings to. (2) The first user setting needs to be card display order, and the setting needs to
  initially allow for the current default order (lowest on left) and the opposite, lowest card on
  right. This allows for the player to decide how to display the cards. More settings will be added
  as we go through this. Second, she feels like the gameplay is a little laggy. When she taps or drags
  a card with her finger it should respond more quickly. Maybe this can be a setting since it seems
  to be find to me as it, but she doesn't like it, so different people may have different desires
  around "responsiveness" to clicks and drags."
- **Follow-up:** ask her to try Quick and Instant on the Surface, and to say whether Game speed Fast
  helps. Tune the values in `16-settings.md` from what she reports.

## R-006 — Bigger cards and a clearer font, from play-testing
- **Status:** Done 2026-11-24, pending play-test feedback. See D-060 (Fira Sans, jumbo outlined
  card indices) and D-061 (183 × 256 cards for the hand and the trick).
- **Requested:** 2026-11-24, by the owner, passing on his wife's feedback
- **Request (original wording):** "Okay, so the next think my wife wanted was larger cards, the
  current ones are too small, and a clearer font that's easier to read, maybe a bit thicker/heavier
  weight."
- **Reference:** the owner supplied a photo of an older commercial Hearts game, with the instruction
  to use it only to extract relative sizing and weights. Nothing else was taken from it.
- **Choices made by the owner:** the new font applies to the cards and all interface text; only
  the player's hand and the trick get bigger (opponents' fans stay compact); font picked from an
  audition sheet (Fira Sans + Fira Sans Condensed, option B of four).

## R-007 — Choosable card decks, starting with a rounded one
- **Status:** In progress. Built 2026-11-25: the Card deck setting with two decks, Classic and
  Rounded; see D-062, `07-themes.md` §Card decks, and `16-settings.md` §5. More decks (other
  colors, then new artwork) can be added later.
- **Requested:** 2026-11-25, by the owner, passing on his wife's feedback
- **Request (original wording):** "my wife likes all the new changes, but still feels the font on
  the cards is too sharp and needs a more rounded look to it. Maybe we should add a card-deck
  look-and-feel section to the settings to allow for the user to choose from multiple "decks" with
  each deck having a different font, colors, and (eventually) artwork. We could make the current
  "deck" the first one in the set, and add a new one with blue backs and a more rounded font as the
  next one, that way we achieve 2 goals, one to get my wife her more rounded font, and the second of
  setting us up for better personalization overall by allowing users to choose their decks."
- **Choices made by the owner:** Nunito ExtraBold, picked from an audition of six rounded fonts
  (Nunito Black and ExtraBold, Fredoka Bold and SemiBold, Baloo 2 ExtraBold, M PLUS Rounded 1c
  ExtraBold). Deck names Classic and Rounded.

## R-008 — A rules screen for every game
- **Status:** Done 2026-11-25 (spec 12 §10, D-082), approved by the owner. Every new game
  gets a rules file in `spec/content/rules/` as part of being built.
- **Requested:** 2026-11-25, by the owner
- **Request (original wording):** "These look great!  Let's add one more thing: On each game, we need
  to add a "rules" screen that the user can bring up by clicking an icon or "something" on the app
  screen in order to understand the rules of that game, then on that screen we display the basic
  rules, order of play, and any special rules such as those decisions you made above.  Can we add
  that?  We will need this for all the games, not just gin and rummy 500."

## R-009 — Felt texture and more table colors
- **Status:** In progress 2026-11-27 (D-086, D-087, spec 16 §6, `07-themes.md` §Classic Casino table
  felt). The owner likes the colors; the texture was redone for 4K screens and awaits his review.
- **Requested:** 2026-11-27, by the owner
- **Request (original wording):** "The next thing we need to work on it that the card table top is a
  uniform shaded green table. Most other card games out there give is a very light, subtle texture
  like it is felt.  We need to experiment with that. Also we need to allow the user more choices of
  card table top cover color. Let's allow blue and maybe some subtle shades of dark red and/or gold or
  orangish, but nothing too garish."

## R-010 — Poker for KardCoins, and the casino regulars' coins
- **Status:** In progress 2026-11-27: Five-Card Draw (spec 19, D-088 to D-093) and the regulars'
  balances (spec 15 §6, D-090). Later: Five- and Seven-Card Stud, Texas Hold'em. Blackjack was built 2026-12-01 (R-002, spec 23).
- **Requested:** 2026-11-27, by the owner
- **Request (original wording):** "ok, so next let's look at adding some games that require using
  your kardcoins.  Let's try adding basic 5 card draw poker.  We'll most likely need to add some poker
  chip graphics and chip stack graphics as well as sounds and animations for the chips as well when you
  ante, bet, etc.  Also, I've been thinking we may need to include kardcoin amounts that the other
  virtual players have as well.  we should make their amounts start at 500 like you when the game
  starts, and then they should be given amounts requisite to the totals you would earn after every game
  you play with them. players that you don't play with should also be "earning or losing" amounts with
  every game as well becuase it's assumed they are "playing" elsewhere and we need them to have stacked
  coin amounts if you choose them to play against in the poker game, even if you've never played them
  in other card games.  It's sort of a lightweight simulation of a casino with these guys all being
  regulars that earn and lose money in the background while you play as well, regardless if you are
  playing against any of them specifically in any given game or turn.  my goal is to eventually add
  other poker variants (5 card and 7 card stud, texas hold 'em, etc.) so if you need to make anything
  reusable for this, go ahead and do so.  I'll eventually be adding blackjack too.  You did a great job
  on the rules for all the other games without having to ask. Feel free to just do that same process
  this time, and just list your decisions at the end."

## R-011 — An Android version for tablets, sideloaded as an APK
- **Status:** Idea (investigated 2026-11-28; the owner said to record it and not start yet). Open
  questions Q21–Q23 must be answered before work starts.
- **Requested:** 2026-11-28, by the owner
- **Request (original wording):** "let's investigate what it would take to generate an android version
  of the app for android tablets.  I know that android allows installs via apk sideloading, so I think
  we may be able to build an android version without having to register it with the Google Play Store.
  Is that correct?  What would it take to do this?" Then: "yes, record it in the roadmap with all this
  detail for now, but let's not start it yet."

### Sideloading without the Play Store (as researched 2026-11-28)
- Yes, an APK can be installed without a Play Store listing. Google is phasing in **developer
  verification** for apps installed on certified Android devices: it began **2026-09-30** in a few
  regions and with participating stores only, and a **global expansion is planned for 2027**. In the
  US, plain sideloading (download the APK, allow "Install unknown apps", install) still works today.
- Once verification applies in our region, an app from an unregistered developer can still be
  installed in three ways:
  1. **Over ADB** from a computer. Every phase announced so far exempts this.
  2. **The "advanced flow"** on the tablet, which lets an experienced user install unverified apps.
  3. **A free "limited distribution" developer account**, meant for students and hobbyists (early
     access from June 2026). It needs a Google sign-up but no Play Store listing or fee; some
     reports say the users must accept an invitation.
- **Updates are the catch:** once the rules apply, an update to an unregistered app may fail unless
  it goes through ADB or the advanced flow.
- Secondary sources disagree on some dates. Check Google's official pages
  (developer.android.com/developer-verification) again before relying on details. Sources read:
  the Android Developers Blog post "Android developer verification: Rolling out to all developers on
  Play Console and Android Developer Console", and Android Authority's sideloading timeline and
  workaround articles.

### Recommended approach: a new runtime, Capacitor for Android
Electron does not run on Android, so this is a new runtime (spec 05, D-004), with its own
`spec/runtimes/capacitor-android.md` and the core spec unchanged.
- **Capacitor** (MIT) wraps the existing renderer (`dist/renderer`) in an Android app that draws with
  the tablet's built-in **Android System WebView**, the same Chromium family Electron bundles.
- **Why it fits:** the renderer already runs the whole game (logic, layout, Web Animations, Web Audio,
  Pointer Events). The only Electron-specific pieces are the `window.freekards` preload bridge's two
  uses:
  - `store` (profiles and stats, D-051): profiles already fall back to localStorage, but Android
    should get a file store with the same atomic write and `.bak` behaviour (Capacitor's Filesystem
    plugin or a small native plugin).
  - `credits.openNotice` (D-066): the Electron and Chromium notices are replaced by Capacitor and
    AndroidX notices on Android.
- **One universal APK:** no native code of our own, so one APK covers every tablet's processor. About
  40 MB, mostly audio and voices (the renderer build is about 37 MB). The browser engine is the
  system's, so it is not bundled.
- **Alternatives considered:** Tauri 2 mobile (adds a Rust toolchain for no gain); Godot (a full
  rewrite); a web app installed from freekards.org (needs hosting and an offline cache, and goes
  against the no-remote-content rule).

### Work list
1. **Toolchain:** JDK 21 (the dev machine has only Java 8), the Android SDK command-line tools
   (platform, build-tools), and the Gradle wrapper. GitHub's Ubuntu CI runners already include the
   Android SDK.
2. **Project setup:** Capacitor config and an `android/` project, using the app ID
   `io.github.richarddlarson.cardtable` (D-034, never change).
3. **Android behaviour:**
   - Landscape-locked (spec 11 §5), full screen with the system bars hidden.
   - The Back gesture opens the pause menu or goes back a screen, instead of quitting the app.
   - Audio (the `AudioContext`) suspends when the app goes to the background and resumes after.
   - Quit calls the Android exit.
   - Check the WebView's autoplay setting; the renderer already resumes audio on the first press.
4. **Signing:** create our own signing key (free, self-made). Every future update must be signed
   with the same key, or the app has to be uninstalled first, which wipes the player's profiles and
   KardCoins. The key needs a safe backup, plus a GitHub secret for CI signing.
5. **Licensing and SBOM (spec 09):**
   - Shipped parts: Capacitor (MIT) and AndroidX libraries (Apache-2.0), added to the SBOM.
   - The Android SDK is a build tool under Google's own SDK license, not an open-source license. It
     is not shipped, but the owner must approve it before it goes in `sbom/build-tools.json` (Q23).
   - A CycloneDX Gradle plugin (Apache-2.0) to list the Java dependencies.
6. **CI:** the tag release workflow builds and signs the APK and attaches it next to the Windows and
   Linux installers, named `FreeKards-<version>-android.apk`.
7. **Spec:**
   - New `spec/runtimes/capacitor-android.md`.
   - Decision entries for each choice.
   - Android tablets added to the target devices in spec 11 §1.
   - Android added to the platforms in spec 01.
   - Install instructions in the README.
8. **Testing:** an Android emulator on the dev machine, then the real tablet over wireless ADB.

### Things to check during the port
- **Screen size:** many Android tablets are 16:10 at about 1280×800 logical units, inside the
  supported range (spec 11 §1, which covers 16:9 to 3:2). Smaller tablets (about 8") may be too tight
  for the touch-target and card-overlap rules (spec 11 §4).
- **WebView version:** the system WebView updates on its own and may lag or differ from Electron's
  Chromium; set a minimum Android version and WebView version.
- **Performance:** Android tablets may be slower than the Surface Pro 9; watch card animation
  smoothness (the Electron runtime notes already name PixiJS as a fallback).
- **Opus audio:** Android's WebView decodes Opus; confirm music crossfades and voice clips play.

### Size
About one session for a working APK, and another for polish, CI, and the spec.

## R-002 — Remaining games
- **Status:** In progress. **Spades** built 2026-11-25 (spec 17, D-070 to D-074). **Gin Rummy** and
  **Rummy 500** built 2026-11-25 (spec 18, D-076 to D-081), approved by the owner. **Solitaire**
  (Klondike, FreeCell, Spider, Pyramid, Golf) built 2026-11-28 (spec 20, D-102 to D-106).
  **Blackjack** built 2026-12-01 (spec 23, D-120 to D-124).
- **Request for Blackjack (original wording, 2026-12-01):** "Okay, I think it's time to add blackjack
  now. Let's look into what that might look like..." Then, from the options offered: "You choose 0 to
  4 regulars", "Tap chips onto the spot", "Hint button", "Standard set + a few options".
- **Request for Solitaire (original wording, 2026-11-28):** "We're going to add a solitaire game", then,
  asked which games, draw rule, and coins: all five offered; Klondike draw "Player's choice"; "Coins and
  a commentator, but make the commentator optional via a setting."
- **Games:** ~~Spades~~, ~~Rummy 500~~, ~~Gin Rummy~~, ~~Blackjack~~ (built 2026-12-01, spec 23), Poker (Five-Card Draw started,
  R-010; Stud and Hold'em later), ~~Solitaire~~, ~~Kings Corners~~ (built 2026-11-29, spec 21,
  D-113 to D-116). Open question Q8 covers house rules.
- **Request for Kings Corners (original wording, 2026-11-29):** "Now I'd like to add a new card game
  called "King's Corners". Can you look up that game and see if you can get all the necessary info
  required to build it?" Then: "You can use the more canonical name of "Kings Corners", I'm fine with
  that. I think maybe we should make items 1 and 2 options for the user to select at the start of the
  game. All the other rules are fairly consistent across rules sources. The item 7 variants can be
  left for later. You can feel free to take a note on them for it we ever want to add more to our
  version of the game."
- **Request for the rummy games (original wording, 2026-11-25):** "Let's try adding something
  different. I want to add 500 Rummy and Gin (both 2 player only) to the list of available games.
  They are very similar games, so it may make sense to try and add them in a single session. You did a
  great job adding Spades without my answers, so go ahead and do the same thing for these two games as
  well. Same situation: make the decisions wherever there's a question, then document them at the end
  and I can override later."

## R-012 — More Kings Corners variants
- **Status:** Idea. **Origin:** the owner, 2026-11-29, while adding Kings Corners: "The item 7 variants
  can be left for later. You can feel free to take a note on them for it we ever want to add more to
  our version of the game."
- **Details:** the variants found in the rules sources are listed in spec 21 §10 (chips and a pot,
  other scoring, drawing two, building by suit, the four-card deal, jokers, collecting corners, draw
  until playable). Each would be a setup option.

## R-014 — macOS version
- **Status:** In progress (D-119). **Origin:** the owner, 2026-11-30: "let's also look into what it
  would take to add build targets for apple MacOS, but for older intel macs as well as newer ARM-based
  (M1+, A1+, etc.) macs. I would love to round out the desktop deliverables with mac versions of the
  app if possible."
- **Details:** universal `.dmg`, ad-hoc signed, launch-tested in CI on both processors. Waiting on a
  test on a real Mac (download, Open Anyway, play with a mouse or trackpad), which the owner is
  arranging. Later: an Apple Developer ID and notarization to remove the first-run prompt (Q3).

## R-013 — A website for freekards.org
- **Status:** Done (D-118, spec 22). **Origin:** the owner, 2026-11-30: "generate an HTML landing page and host
  it using github pages from this repository so that we have something nicer than the default
  repository link to send people to from the freekards.org domain".
- **Details:** a page in the game's look that explains FreeKards and why it exists, with direct links
  to the latest release's installer for each OS and processor, kept current automatically. A demo
  was approved on 2026-11-30. It needs a full (not pre-) release to link to: v1.0.0 (D-117).

## R-004 — More natural-sounding character voices
- **Status:** Idea
- **Requested:** 2026-11-24, by the owner
- **Request (original wording):** "I would prefer a more natural human sound, the generated ones are a
  little fake sounding due to the tools being used. But for now that's OK. Add a todo for later to
  investigate other ways to generate the voiced speech that result in more natural human sounds."
- **Current state:** Piper voices (D-047, D-048) are clear but sound synthetic, like an audiobook reader.
- **Directions to investigate** (each must pass D-014 and D-047: permissive model **and** clean
  training data, all the way down the fine-tuning chain):
  - Newer open TTS models with more expressive prosody, for example Kokoro (Apache-2.0 weights;
    check its training-data provenance carefully, since some of its data is reportedly synthetic
    audio from commercial engines), StyleTTS 2, Parler-TTS, and successors released by then.
    Many popular models are ruled out by non-commercial licenses (for example XTTS/CPML and F5-TTS).
  - Expressive controls on the current engine: per-line pace and pitch, emphasis markup, and
    post-processing.
  - **Recorded human voices**: volunteers (family, friends, community) record the lines under a
    CC0 release form. This sounds most natural and is cleanest legally, but costs the most effort per
    line, and new lines need new sessions.
- **Constraint:** keep the pipeline in `scripts/build-voices.py` (or its successor) so voices can be
  swapped per character without code changes; only `voice.tts` and the clips change.

## R-003 — Smaller items noted along the way
- **Status:** Idea
- ~~App icon (all platforms)~~ **Done** 2026-11-25 (D-067). Still open: Linux `desktopName` for window grouping.
- ~~About & Credits screen showing the SBOM, licenses, and attributions (spec 09 §5).~~ **Done**
  2026-11-25 (D-066).
- ~~Character portrait art for the Classic Casino theme (spec 07, 08).~~ **Done** 2026-11-29: all six
  in the inked style (D-110, D-111), with faces that react in play (D-112).
- Phase 2 court-card art from public-domain 19th-century designs (D-027).
- Bright Illustrated theme (D-009).
- Code signing for Windows installers: deferred for the first releases (D-068); route still open (Q3).
- Optional sound stingers (hearts broken, Queen of Spades, moon shot, win/lose); `table.*` and
  `game.*` cues exist but have no files.
- Characters replying to each other (Q20).
- Save and resume a game in progress (Q13). Solitaire especially: a deal left half-played is lost.
- Solitaire: a real solver behind Hint (FreeCell above all), and perhaps a "winnable deals only" option
  for Klondike (D-104).
