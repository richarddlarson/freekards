# Session log

What each working session did, newest first. The latest session is at the top of
[14-roadmap.md](14-roadmap.md) ("Where we left off"); it moves here when the next session ends (D-132).
Never edited after the fact, like the decision log.

**2026-12-17 (eighteenth session):** Branch `session/2026-12-17-dependabot-updates`. Merged as PR #41.
The owner asked to bring the project up to date with Dependabot. This finishes Dependabot PR #40
(Electron 45.7.0, Vite 8.4.2, opentype.js 2.0.1, @types/node 26.6.12) with regenerated SBOMs
(D-134); the licenses are unchanged, and the card, chip and portrait generators give the same
output on opentype.js 2.0.1. The Stack table in `runtimes/electron.md` had fallen behind earlier
updates and now lists the pinned versions. The branch `dependabot/github_actions/actions-321546ba53`
was left behind by PR #32 (closed; its setup-node 7.2.0 pin reached main in PR #35).

**2026-12-14 (seventeenth session):** Branch `session/2026-12-14-kings-undo`. v1.4.0
(D-146) was published by the owner on 2026-12-11. The owner asked for **Undo in Kings Corners**: during
the player's turn, an Undo button takes back their plays from the hand and their pile moves, newest
first, one per tap; draws are final, and once the turn passes nothing from it can be undone (D-147,
spec 21 §7.3, R-017). The owner play-tested it and accepted the assistant's details (pile moves
included, one step per tap, the secondary button after the others, no dialogue), then asked to push.
Merged as PR #37. Then the owner asked for a release: branch `session/2026-12-14-release-v1.4.1`
bumps to **v1.4.1** (D-148, the owner's choice of number), in a release PR of its own, merged as
PR #38. Tag `v1.4.1` went on its merge commit; the tag build passed, and the owner published v1.4.1
on 2026-12-14 (the Latest release). The website redeployed with the 1.4.1 download links.

**2026-12-10 (sixteenth session):** Merged as PR #34. The owner
passed on a request to let players rearrange their cards, asked for it in as many games as possible,
and left the choices to the assistant (overnight, no questions). Built in Hearts, Spades, Gin Rummy,
Rummy 500, Kings Corners, and Five-Card Draw: drag a card sideways along the hand; the other cards
slide apart to show where it will land; new cards join beside their natural neighbours; a **Sort**
button appears while the hand is in the player's own order (D-142, spec 16 §2.1). In the rummy games
the order is a fourth Arrange view, **Mine** (D-143, spec 18 §4.3). Blackjack and solitaire are left
out. The in-app rules for the six games say how. R-016 records the request. The owner play-tested
it and accepted D-142 and D-143. Getting PR #34 merged also brought D-144 (the CI agent may merge
when its task quotes the owner's OK; a project allow rule and a tighter guard hook) and D-145
(`.nvmrc` pins Node 26.15.0, because CI's cached Node 26 varied and broke the SBOM check). Then
branch `session/2026-12-10-dependabot-updates` (not pushed) finished Dependabot PRs #32
(actions/setup-node 7.2.0, with its `sbom/build-tools.json` pin) and #33 (Biome 2.6.10, Electron
45.6.1, Vite 8.4.1) with regenerated SBOMs (D-134), merged as PR #35 (#32 and #33 closed). Then the
owner asked for a release: branch `session/2026-12-10-release-v1.4.0` bumps to **v1.4.0** (D-146), in a
release PR of its own because PR #35 changed `pages.yml` (D-137).

**2026-12-06 (fifteenth session):** Branch `session/2026-12-06-dependabot-tar`. The owner asked for a
remediation plan for the open Dependabot alerts, then approved all four steps. All 15 were in build-only
tools under `electron-builder` 26. `tar` updated to 7.5.24, then overridden to 8.1.3, which fixes the
other 13 `tar` alerts (D-140); a local Linux build with an empty tool cache passed. The `glob` alert was
dismissed on GitHub with its reason (D-141), and R-015 tracks moving to `electron-builder` 27, which
fixes both properly. Pushed as PR #31; CI passed, and the owner tested the CI-built Windows ARM and
Linux x64 installers, which work. Someone else will test the Mac build later; assumed fine for now. The
next release's CHANGELOG should list D-140 and D-141 under Changed.

**2026-12-06 (fourteenth session):** Branch `session/2026-12-06-kings-optional-draw`. The owner asked
for a Kings Corners option where a player who played at least one card from their hand doesn't have
to draw, for Draw: End of turn only, on by default, with a button to end the turn. Built as the
**Draw after playing** setup row (Optional, the default, or Required) and a **Done with turn** button
beside **Draw a card** once a card is played; the computer players skip the optional draw, weaker ones
sometimes drawing anyway (D-138). Hands now last longer by default (spec 21 §6). The setup panel's rows
were tightened to keep it on a 3:2 screen, and hidden setup rows now really hide, which also fixes
Blackjack's Who row with Just me. The owner asked to merge it (PR #30) and release it as **v1.3.0**
(D-139), tagged on the merge commit; the owner publishes the draft release.

**2026-12-02 (thirteenth session):** Branch `session/2026-12-02-hero-install-steps`. Owner feedback:
Mac users clicked the big download button at the top of the website and never saw the "Open Anyway"
steps further down. The suggested installer's install steps now appear right under that button
(D-135). The owner then asked for a new release so the checksums from the hardening (D-129) reach
people: **v1.2.1** (D-136), with a "Checking a download" group on the website linking `SHA256SUMS`,
checking steps for each system in SECURITY.md, and the README and CHANGELOG brought up to date. The
PR was merged at the owner's request (PR #28), the v1.2.1 tag pushed, and the owner published
v1.2.1 on 2026-12-03. The website's redeploy for the release did nothing, because the tag was on the
same commit the merge had already deployed (D-137); a follow-up commit and a manual run of the
`pages` workflow put v1.2.1 on the site. Nothing is waiting on the owner.

**2026-12-01/02 (twelfth session, continued):** Blackjack (D-120 to D-124), Kings Corners pile dragging
(D-125), and wider score panels (D-126) were merged as PR #21, and **v1.2.0 was released** (PR #22, published
2026-12-01) after GitHub's Mac runners ran short twice. Then, at the owner's request, a security review and
clean-up, merged as PR #24: an automatic re-run for jobs GitHub never found a machine for (D-127), GitHub
protection settings (rulesets for `main` and the `v*` tags, Dependabot, CodeQL, private vulnerability
reporting; D-128), app and release hardening (Electron fuses, checksums and attestations; D-129), standard
repository files (D-130), the renderer organized by game (D-131), a decision index, this session log, tests
by area and screen tests (D-132), and Biome lint and format in CI (D-133). Finally PR #26 fixed CodeQL's one
warning and recorded how Dependabot PRs get their SBOMs regenerated (D-134), and Dependabot's first
build-tools update (Electron 45.5.0 and four tools) was finished that way and merged as PR #25. GitHub is
clean: no open PRs or alerts (CodeQL's alert closes with the next scan of `main`). The owner then
play-tested Blackjack and approved the assistant's details (D-121 to D-124 Accepted, 2026-12-02).
Nothing is waiting on the owner.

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

**2026-11-28 (eighth session):** Branch `session/2026-11-28-ci-agents-and-solitaire`. First, pushes,
merges, and CI waits now run in the background `ci-shipper` agent, guarded by a project hook (D-101,
`04-process.md` §CI hand-off). Then **Solitaire** (R-002): the owner chose Klondike, FreeCell, Spider,
Pyramid, and Golf, Klondike draw 1 or 3 as the player's choice, KardCoins, and a commentator that a
setting can turn off (D-102, answering Q7). The assistant made the other choices (D-103 to D-106,
Proposed): one engine for all five games, Hint / No more moves / Finish / unlimited Undo, a table with
a bottom bar, payouts by variant, per-variant stats, and 114 new voiced commentator lines (spec 20).
Then a win celebration: five were tried, and the owner chose **suit fireworks** as the most
FreeKards' own (D-107, spec 20 §8.5). Merged as PR #13.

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
