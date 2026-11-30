# FreeKards

Free, open-source classic card games with friendly computer opponents, for Windows, Mac, and Linux
on both x64 and ARM64.

Games: **Hearts**, **Spades**, **Rummy 500**, **Gin Rummy**, **Kings Corners**, **Five-Card Draw
poker**, and **Solitaire** (Klondike, FreeCell, Spider, Pyramid, and Golf) are playable. Coming
later: more poker games and Blackjack.

> **Status:** the current release is **v1.0.0**, the first full release. Hearts, Spades, Rummy 500,
> Gin Rummy, Kings Corners, Five-Card Draw, and five kinds of Solitaire are fully playable. More games
> are coming.

## Download and install
Get the installer for your computer from **[freekards.org](https://freekards.org)**, or from the
[Releases page](https://github.com/richarddlarson/freekards/releases). Each release lists which
file to download.

- **Windows** (x64 or ARM64): run the `.exe`. The installer is not code-signed yet, so Windows
  may show "Windows protected your PC" the first time. Click **More info**, then **Run anyway**.
- **Mac** (Intel or Apple Silicon, macOS 13 Ventura or later): open the `.dmg` and drag FreeKards
  into Applications. It isn't notarized by Apple yet, so the first time macOS says it can't verify
  FreeKards. Click **Done**, then go to **System Settings → Privacy & Security** and click
  **Open Anyway**. The first release with a Mac version is the one after v1.0.0.
- **Linux Mint, Ubuntu, Debian:** open the `.deb` to install it. On other distributions, use the
  `.AppImage` (mark it executable, then run it).

## Features
- **Seven games:**
  - **Hearts**, with an optional Jack of Diamonds rule.
  - **Spades**, played with a partner, to 300 or 500 points.
  - **Rummy 500** and **Gin Rummy**, for two players.
  - **Kings Corners**, for 2 to 4 players: build down around a cross and fill the corners with
    Kings. You choose when to draw and whether playable cards must be played.
  - **Five-Card Draw poker**, played with your KardCoins as chips, at three stakes from very casual
    (1-coin antes) up. Chips stack, slide, and pay out on the table.
  - **Solitaire:** Klondike (draw 1 or 3), FreeCell, Spider (1, 2, or 4 suits), Pyramid, and Golf,
    with unlimited Undo, Hint, and Finish. An optional **Highlight matches** setting makes the card
    you can drop on glow while you drag. Win and the table lights up with suit fireworks.
- **A small casino of regulars:** the six computer characters have their own KardCoins, which they
  win and lose as you play, whether or not they're at your table. See who's richest on your stats
  page.
- **Made for touch screens** such as the Surface Pro: tap or drag cards, with animated dealing and
  play. A mouse works too.
- **Six computer opponents with personalities.** They comment on the game in speech bubbles and out
  loud, and play at Easy, Medium, or Hard. Each has an original cartoon portrait whose face reacts
  as the game goes: happy, annoyed, smug, surprised, sad, or deep in thought, with a blink now and
  then.
- **A rules screen for every game**, one tap away on the table (the **?** button).
- **Player profiles:** each player has their own statistics and KardCoins, earned by playing and
  won or lost at the poker table.
- **Personal settings for each player:** two card decks (Classic and Rounded), five felt table
  colors, card order, how quickly a touch plays a card, and game speed.
- **Sound:** card sounds, a playlist of background music, and separate volume controls for music,
  sound effects, and voices.
- **100% offline.** No accounts, no ads, no tracking.

### Planned
- More poker games (Five- and Seven-Card Stud, Texas Hold'em) and Blackjack.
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

## License and third-party content
FreeKards is MIT-licensed ([LICENSE](LICENSE)). Everything bundled with it uses permissive or
public-domain licenses, and is listed in a software bill of materials in [`sbom/`](sbom/).
The policy is in [`spec/09-licensing-and-sbom.md`](spec/09-licensing-and-sbom.md).

FreeKards is an independent project, not affiliated with any commercial card-game product.
