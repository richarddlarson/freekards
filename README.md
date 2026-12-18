# FreeKards

[![CI](https://github.com/richarddlarson/freekards/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/richarddlarson/freekards/actions/workflows/build.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/richarddlarson/freekards)](https://github.com/richarddlarson/freekards/releases/latest)
![Platforms: Windows | macOS | Linux](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux-informational.svg)

Free, open-source classic card games with friendly computer opponents, for Windows, Mac, and Linux
on both x64 and ARM64.

Games: **Hearts**, **Spades**, **Rummy 500**, **Gin Rummy**, **Kings Corners**, **Five-Card Draw
poker**, **Blackjack**, and **Solitaire** (Klondike, FreeCell, Spider, Pyramid, and Golf) are
playable. Coming later: more poker games.

> **Status:** the current release is **v1.4.1**, which adds Undo to Kings Corners. Hearts, Spades, Rummy 500,
> Gin Rummy, Kings Corners, Five-Card Draw, Blackjack, and five kinds of Solitaire are fully
> playable, on Windows, Mac, and Linux. More games are coming.

## Download and install
Get the installer for your computer from **[freekards.org](https://freekards.org)**, or from the
[Releases page](https://github.com/richarddlarson/freekards/releases). Each release lists which
file to download.

- **Windows** (x64 or ARM64): run the `.exe`. The installer is not code-signed yet, so Windows
  may show "Windows protected your PC" the first time. Click **More info**, then **Run anyway**.
- **Mac** (Intel or Apple Silicon, macOS 13 Ventura or later): open the `.dmg` and drag FreeKards
  into Applications. It isn't notarized by Apple yet, so the first time macOS says it can't verify
  FreeKards. Click **Done**, then go to **System Settings → Privacy & Security** and click
  **Open Anyway**.
- **Linux Mint, Ubuntu, Debian:** open the `.deb` to install it. On other distributions, use the
  `.AppImage` (mark it executable, then run it).

Each release has a `SHA256SUMS` file for checking a download, and every installer has a GitHub
build-provenance attestation ([SECURITY.md](SECURITY.md#checking-a-download)).

## Features
- **Eight games:**
  - **Hearts**, with an optional Jack of Diamonds rule.
  - **Spades**, played with a partner, to 300 or 500 points.
  - **Rummy 500** and **Gin Rummy**, for two players.
  - **Kings Corners**, for 2 to 4 players: build down around a cross and fill the corners with
    Kings. You choose when to draw, whether a player who played a card must still draw, and whether
    playable cards must be played. Changed your mind? **Undo** takes back your moves until your turn
    ends.
  - **Five-Card Draw poker**, played with your KardCoins as chips, at three stakes from very casual
    (1-coin antes) up. Chips stack, slide, and pay out on the table.
  - **Blackjack** against the dealer, alone or with up to four of the regulars at the table, played
    with your KardCoins as chips. Tap chips onto your spot to bet; a Hint button shows the
    basic-strategy move. Choose 1, 2, or 6 decks, whether the dealer hits soft 17, and surrender.
  - **Solitaire:** Klondike (draw 1 or 3), FreeCell, Spider (1, 2, or 4 suits), Pyramid, and Golf,
    with unlimited Undo, Hint, and Finish. An optional **Highlight matches** setting makes the card
    you can drop on glow while you drag. Win and the table lights up with suit fireworks.
- **A small casino of regulars:** the six computer characters have their own KardCoins, which they
  win and lose as you play, whether or not they're at your table. See who's richest on your stats
  page.
- **Made for touch screens** such as the Surface Pro: tap or drag cards, with animated dealing and
  play. A mouse works too.
- **Your hand, your order:** in every game where you hold a hand (except Blackjack), drag a card
  sideways to put it where you like. New cards join next to their neighbours, and **Sort** puts the
  hand back in order.
- **Six computer opponents with personalities.** They comment on the game in speech bubbles and out
  loud, and play at Easy, Medium, or Hard. Each has an original cartoon portrait whose face reacts
  as the game goes: happy, annoyed, smug, surprised, sad, or deep in thought, with a blink now and
  then.
- **A rules screen for every game**, one tap away on the table (the **?** button).
- **Player profiles:** each player has their own statistics and KardCoins, earned by playing and
  won or lost at the poker and blackjack tables.
- **Personal settings for each player:** two card decks (Classic and Rounded), five felt table
  colors, card order, how quickly a touch plays a card, and game speed.
- **Sound:** card sounds, a playlist of background music, and separate volume controls for music,
  sound effects, and voices.
- **100% offline.** No accounts, no ads, no tracking.

### Planned
- More poker games (Five- and Seven-Card Stud, Texas Hold'em).
- Ways to spend KardCoins, and player avatars.
- More visual themes and card decks.

## Spec-driven
The [`spec/`](spec/) folder is the source of truth. It is complete enough to rebuild the app from it
alone, and the core spec is engine-neutral, so the game can be ported to other runtimes.
Start at [`spec/README.md`](spec/README.md).

## Developing (Electron runtime)
Requires Node.js 26 (see `.nvmrc`).

```sh
nvm use
npm ci
npm test          # logic-layer tests
npm start         # build and launch the app
npm run licenses  # regenerate SBOMs and run the license check
npm run dist      # build installers for the current platform
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how changes are made, [CHANGELOG.md](CHANGELOG.md) for what
each release added, and [SECURITY.md](SECURITY.md) for reporting a security problem and checking a
download.

## License and third-party content
FreeKards is MIT-licensed ([LICENSE](LICENSE)). Everything bundled with it uses permissive or
public-domain licenses, and is listed in a software bill of materials in [`sbom/`](sbom/).
The policy is in [`spec/09-licensing-and-sbom.md`](spec/09-licensing-and-sbom.md).

FreeKards is an independent project, not affiliated with any commercial card-game product.
