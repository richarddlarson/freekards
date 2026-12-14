# Changelog

What's new in each FreeKards release, newest first. Each release's full notes and downloads are on its
[GitHub release page](https://github.com/richarddlarson/freekards/releases). Version numbers follow
[Semantic Versioning](https://semver.org/); `0.x` releases were pre-releases.

## [1.4.1] — 2026-12-14
### Added
- **Kings Corners: Undo.** While it's your turn, an **Undo** button takes back the cards you played
  and the piles you moved, one at a time, newest first. Drawing a card can't be undone, and once your
  turn ends its moves are final.

## [1.4.0] — 2026-12-10
### Added
- **Arrange your hand your way.** In Hearts, Spades, Gin Rummy, Rummy 500, Kings Corners, and
  Five-Card Draw, drag a card sideways along your hand to put it where you like; the other cards
  slide apart to show where it will land. Cards you're passed or draw join next to their neighbours,
  and a **Sort** button puts the hand back in order. In Gin Rummy and Rummy 500 your order is a
  fourth Arrange view, **Mine**.
### Changed
- Electron updated to 45.6.1.
- Security and version updates for the tools that build FreeKards (not part of the app itself).

## [1.3.0] — 2026-12-06
### Added
- **Kings Corners: Draw after playing.** A new setup option, for when you draw at the end of your
  turn: once you have played a card from your hand, you may end your turn without drawing, using the
  new **Done with turn** button. It's on by default; choose **Required** for the old rule.
### Fixed
- **Blackjack setup:** the Who row now disappears when you play with **Just me**.

## [1.2.1] — 2026-12-02
### Added
- **Checking a download:** each release now has a `SHA256SUMS` file, and every installer a GitHub
  build-provenance attestation proving it was built from this release's code (see SECURITY.md). The
  website links the checksums.
### Changed
- **Security hardening:** the app is locked against being used to run other code (Electron fuses),
  refuses every device permission, opens only secure web links, and uses a stricter
  Content-Security-Policy. Electron updated to 45.5.0.
- **Website:** the steps for the "Windows protected your PC" and Mac "Open Anyway" prompts now
  appear right under the big download button.

## [1.2.0] — 2026-12-01
### Added
- **Blackjack** against the dealer, alone or with up to four regulars, played with KardCoins as chips:
  tap chips to bet, Hit / Stand / Double / Split / insurance, a **Hint** with the basic-strategy move,
  three stakes, and table options (1, 2, or 6 decks; dealer hits or stands on soft 17; surrender).
  144 new spoken lines and a Blackjack tab on My stats.
### Changed
- **Kings Corners:** a pile dragged from the cross follows your finger or mouse, with its targets glowing.
- Score panels widen to fit long names ("The Professor" is no longer cut short).

## [1.1.0] — 2026-11-30
### Added
- **FreeKards for Mac:** one universal app for Intel and Apple Silicon Macs (macOS 13 or later), with
  the standard Mac menu bar.

## [1.0.0] — 2026-11-30
The first full release: the games and features of 0.5.0, and the [freekards.org](https://freekards.org)
website with direct downloads.

## [0.5.0] — 2026-11-30
### Added
- **Kings Corners** for 2 to 4 players, with the draw timing and must-play rule as setup options,
  KardCoins, stats, and new lines for the characters.

## [0.4.0] — 2026-11-29
### Added
- **Solitaire:** Klondike (draw 1 or 3), FreeCell, Spider (1, 2, or 4 suits), Pyramid, and Golf, with
  Undo, Hint, Finish, Highlight matches, suit fireworks, KardCoins, and an optional commentator.
- **Cartoon portraits** for the six characters, with faces that react as you play.
### Fixed
- Characters no longer spell out "Hm", "Hmph", or "Tsk" letter by letter.

## [0.3.0] — 2026-11-28
### Added
- **Five-Card Draw poker** with KardCoins as chips, three stakes, stacking and sliding chips, and a chip
  meter.
- **The casino regulars:** the characters keep their own KardCoins, shown on My stats.
- A felt texture and a **Table color** setting (Green, Blue, Burgundy, Gold, Amber).
### Fixed
- Hearts and Spades explain when a tie keeps the game going; Gin Rummy's discard prompt is clearer.

## [0.2.0] — 2026-11-27
### Added
- **Spades**, **Rummy 500**, and **Gin Rummy**, with 360 new spoken lines.
- A **Rules** screen for every game, and stats and KardCoins for every game.
### Fixed
- The Rounded deck's 8s show their rank; the app icon lost a thin gray edge.

## [0.1.0] — 2026-11-25
The first release: **Hearts** against three computer characters with personalities and voices, player
profiles, KardCoins, settings, and installers for Windows and Linux on x64 and ARM64.

[1.2.1]: https://github.com/richarddlarson/freekards/releases/tag/v1.2.1
[1.2.0]: https://github.com/richarddlarson/freekards/releases/tag/v1.2.0
[1.1.0]: https://github.com/richarddlarson/freekards/releases/tag/v1.1.0
[1.0.0]: https://github.com/richarddlarson/freekards/releases/tag/v1.0.0
[0.5.0]: https://github.com/richarddlarson/freekards/releases/tag/v0.5.0
[0.4.0]: https://github.com/richarddlarson/freekards/releases/tag/v0.4.0
[0.3.0]: https://github.com/richarddlarson/freekards/releases/tag/v0.3.0
[0.2.0]: https://github.com/richarddlarson/freekards/releases/tag/v0.2.0
[0.1.0]: https://github.com/richarddlarson/freekards/releases/tag/v0.1.0
