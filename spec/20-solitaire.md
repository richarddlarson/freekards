# 20 — Solitaire (core spec, engine-neutral)

Status: games and options **[Confirmed]** by the owner (D-102), the win fireworks (D-107), and
Highlight matches (D-108, asked for by the owner; its details are Proposed);
everything else **[Proposed]** (D-103 to D-106), built 2026-11-28. The owner asked for Klondike, FreeCell, Spider, Pyramid, and
Golf; Klondike draw 1 or 3 as the player's choice; KardCoins; and a commentator that can be turned
off in Settings. Shared conventions (card ids, random numbers, state-machine shape) are in
`10-core-logic.md`.

All five games are for **one player**. There are no computer opponents and no difficulty setting.
Each game is a pure state machine (spec 10 §4): `apply(state, action) → (new state, events)`.

## 1. Shared model (D-103)
- **Variants.** Statistics and KardCoins are kept per variant: `klondike-1`, `klondike-3`,
  `freecell`, `spider-1`, `spider-2`, `spider-4`, `pyramid`, `golf`.
- **Cards.** Single-deck games use the card ids of spec 10 §1. Spider uses 104 cards, so each card is
  the id plus a copy number: `QS:0` … `QS:7`. The face drawn is the id before the colon.
- **Ranks.** The Ace is always low: Ace 1, 2–10, Jack 11, Queen 12, King 13. Red suits are H and D.
- **Piles.** A state is a fixed list of piles, the same ids in the same order for every deal of a
  variant. Each pile has an id, a kind, its cards (bottom first, the last card on top), and how many
  cards at the bottom are face down (`down`):
  - `stock` (face down), `waste`, `f0`… foundations, `t0`… tableau columns, `c0`…`c3` FreeCell free
    cells, `p0`…`p27` Pyramid places (one card each, row by row from the top).
  - Pile order: Klondike `stock, waste, f0–f3, t0–t6`; FreeCell `c0–c3, f0–f3, t0–t7`; Spider
    `stock, f0–f7, t0–t9`; Pyramid `stock, waste, f0, p0–p27`; Golf `stock, waste, t0–t6`.
- **State** also holds the variant, the option (Klondike: cards per draw; Spider: suits), the seed,
  the number of moves, the number of redeals, and whether the game is won.
- **Actions:**
  - `move(from, count, to)`: the top `count` cards of a pile onto another.
  - `stock`: tap the stock (Klondike and Pyramid draw, Golf turns one card onto the pile, Spider
    deals a row).
  - `redeal`: turn the waste back over into the stock (Klondike, Pyramid).
  - `pair(a, b)`: Pyramid removes two available cards adding up to 13 (`b` empty for a King).
- Every accepted action adds 1 to the move count. An action after the game is won is rejected.
- **A column's top card turns face up** by itself when the cards on it are gone (event `flipped`).
- **Events:** `moved` (from, to, cards), `drew` (cards), `redealt`, `flipped` (pile, card),
  `to_foundation` (card), `run_completed` (Spider: pile, foundation, cards), `paired` (cards),
  `milestone` (pile), and `won`. A **milestone** is: Klondike and FreeCell, a King reaching a
  foundation; Spider, a completed run; Pyramid, a pyramid row emptied; Golf, a column emptied.
- **Progress** is cards cleared ÷ cards to clear: foundation cards ÷ 52 (Klondike, FreeCell) or ÷ 104
  (Spider); pyramid cards removed ÷ 28; Golf column cards played ÷ 35.
- **The deal** shuffles with the game's seed (spec 10 §3): `newDeck()` (or Spider's 104 cards:
  copies in turn, suits in the order below, Ace to King), shuffled with Fisher–Yates.

## 2. Klondike
- **Deal:** seven columns; row by row, row *r* (0–6) gives one card to each column *c* ≥ *r*, so column
  *c* gets *c* + 1 cards with only the top one face up. The remaining 24 cards are the stock (the last
  card of the shuffled deck is the top of the stock). Waste and foundations start empty.
- **Columns** build down by one rank in alternating colors. Any face-up card can move together with
  the cards on it. Only a King (with its cards) goes into an empty column.
- **Foundations** start with an Ace and build up in suit. A foundation's top card can come back down
  to a column where it fits. Cards never move between two foundations.
- **Stock:** each tap turns the option's number of cards (1 or 3, fewer if fewer remain) onto the
  waste, one at a time, so the last one turned is on top. Only the top waste card can be played.
- **Redeal:** with the stock empty and cards on the waste, the waste turns back over into the stock
  (its order reversed). Unlimited redeals in both Draw 1 and Draw 3.
- **Won:** all 52 cards on the foundations.

## 3. FreeCell
- **Deal:** all 52 cards face up, card *i* of the shuffled deck to column *i* mod 8 (columns of
  7, 7, 7, 7, 6, 6, 6, 6). Four empty free cells and four empty foundations.
- **Columns** build down by one rank in alternating colors. Any card can go into an empty column.
- **Free cells** each hold one card. Cards never move from cell to cell.
- **Foundations** as in Klondike. Cards never come back off a foundation.
- **Moving several cards:** a run in order (alternating colors, descending) moves together if
  count ≤ (empty free cells + 1) × 2^(empty columns), where an empty column that is the destination
  doesn't count.
- **Won:** all 52 cards on the foundations.

## 4. Spider
### 4.1 Cards and deal
- 104 cards. **1 suit:** eight sets of spades. **2 suits:** four sets each of spades and hearts.
  **4 suits:** two of every card (suit order C, D, S, H).
- **Deal:** the first 54 cards round robin, card *i* to column *i* mod 10 (columns 0–3 get 6, the rest
  5), only the top card face up. The other 50 are the stock: five deals of ten.
### 4.2 Play
- A card or run moves onto a card **one rank higher of any suit**, or into an empty column. A run
  moves together only if it is in order **and all one suit**.
- **Stock:** deals one card face up onto every column, `t0` first. Not allowed while any column is empty.
- **Runs:** whenever a column's face-up top 13 cards are King down to Ace in one suit, they go to the
  next empty foundation (`run_completed`, `milestone`), and the column's new top card turns face up.
  Checked after every move (on the destination column) and every deal (on every column).
- **Won:** all 8 runs completed.

## 5. Pyramid
- **Deal:** the first 28 cards face up in seven rows (`p0` at the top; row *r* holds *r* + 1 cards; the
  card at row *r*, position *c* is `p(r(r+1)/2 + c)`). The other 24 are the stock.
- **Available cards:** a pyramid card whose two covering cards (row *r* + 1, positions *c* and *c* + 1)
  are both gone, and the top card of the waste. The top card of the stock is not available. A card
  can't be paired with a card covering it.
- **Pair:** two available cards whose ranks add up to **13**, or a King on its own, go to the removed
  pile (`f0`).
- **Stock:** turns one card onto the waste. **Redeal:** at most **2** times (three passes in all).
- **Won:** all 28 pyramid cards removed. Cards left in the stock or waste don't matter.

## 6. Golf
- **Deal:** five rows of seven, all face up (row by row, columns 0–6); the next card starts the pile
  (the `waste`); the remaining 16 are the stock.
- **Move:** the top card of a column onto the pile if it is one rank higher or lower, any suit. No
  wrapping: only a 2 goes on an Ace, and only a Queen on a King.
- **Stock:** turns one card onto the pile. One pass only.
- **Won:** all 35 column cards on the pile.

## 7. Helpful moves (D-104)
### 7.1 Move scores
Each legal move gets a score; 0 means it doesn't help. Higher is more helpful.

| Game | Move | Score |
|------|------|-------|
| all but Golf | onto a foundation | 100 (+20 if it turns a card face up) |
| Klondike | from the waste to a column | 60 |
| Klondike, Spider | off a column, turning a face-down card up | 80 + face-down cards left in that column |
| Klondike | emptying a column onto another column (not into an empty one) | 30 |
| Klondike | freeing a card that can then go to a foundation | 70 |
| Klondike | from a foundation, or anything else | 0 |
| FreeCell | from a free cell: to a column with cards / to an empty column / to a cell | 60 / 15 / 0 |
| FreeCell | freeing a card that can then go to a foundation: to a column / to a cell | 70 / 45 |
| FreeCell | digging toward a card a foundation needs next (*d* cards above it, moving ≤ *d*): to a column / to a cell | 38 − *d* / 35 − *d* |
| FreeCell | emptying a column (not into an empty one) | 50 |
| FreeCell | moving a run off a card it already follows | 0 |
| FreeCell | other column moves: to an empty column / onto cards | 20 / 40 |
| Spider | emptying a column (not into an empty one) | 50 |
| Spider | onto the same suit, when the card under it isn't already the same suit one higher | 60 |
| Spider | off a card it doesn't follow in rank: to an empty column / onto cards | 15 / 30 |
| Pyramid | a King alone | 90 |
| Pyramid | two pyramid cards / with the waste | 70 / 50, + the lower row of the two |
| Golf | any legal move | 50 + cards in that column |

Moves are ranked by score; ties keep the order of the legal-move list (piles in pile order, counts
from 1 up, destinations in pile order). A **position key** (every pile's cards and face-down count)
identifies a position.

### 7.2 Hint and "No more moves"
- **Hint:** the best-scoring move that doesn't lead back to a position seen earlier in this game;
  otherwise the stock (draw or deal); otherwise a redeal; otherwise "No helpful moves left". It is a
  simple guide, not a solver.
- **Stuck** (checked after every move): Golf, Pyramid, and FreeCell, when there is no legal action at
  all; Spider, when the stock is empty and no move scores above 0; Klondike, when no move scores above
  0 in any position reached by drawing and redealing through the whole stock and waste.
### 7.3 Finish
- Klondike, once the stock and waste are empty and every card is face up; FreeCell, once every
  column is in descending rank order from bottom to top. Finish then plays the lowest card that can go
  to a foundation, one at a time, until the game is won.
### 7.4 The automatic player
Used for the self-playing demo and the tests: Finish when possible, else the Hint, avoiding
positions already seen. It gives up after drawing or redealing more times in a row than there are
cards in the stock and waste, plus 2, without a helpful move.
Measured over seeds 1–100, it wins Klondike Draw 1 41%, Draw 3 9%, FreeCell 6%, Spider 1 suit 17%,
2 and 4 suits 0%, Pyramid 42%, and Golf 2%. These numbers check the engine; a careful player with
Undo does much better.

## 8. Screens (D-105)
### 8.1 Setup
- The main menu's **Play Solitaire** button (spec 12 §1) opens the **Solitaire** setup panel:
  - **Game:** Klondike | FreeCell | Spider | Pyramid | Golf, with one line about the game below:
    "The classic. Build each suit up from Ace to King." · "Every card face up, and four free cells.
    Almost every deal can be won." · "Two decks, ten columns. Build runs of one suit from King down to
    Ace." · "Remove pairs of cards that add up to 13." · "Clear the columns one card higher or lower at
    a time."
  - **Draw:** 1 card | 3 cards (Klondike only). **Suits:** 1 suit | 2 suits | 4 suits (Spider only).
  - **Highlight matches:** On | Off (D-108), for all five games, with a line below: "While you drag a
    card, the card or place it can go on glows." (On) or "Dragged cards get no help finding their
    place." (Off). See §8.3.
  - **Keeping you company** (only when the Commentator setting is On, spec 16 §7): **Random** and a
    tile per character, as on the 2-player setup; the chosen tile's badge reads "Watching". The hint
    reads "Someone from the card room" (Random) or "Ready!". With the setting Off, a note says "You're
    playing alone. Turn on the Solitaire commentator in Settings for some company."
  - **Back** | **Rules** (the chosen game's rules) | **Deal!**
- The choices are saved in the profile when Deal! is pressed (spec 15 §2). Defaults: Klondike, Draw 1,
  1 suit, Highlight matches Off, Random.

### 8.2 Table layout
Logical units on the reference table (spec 11). Every card is drawn at **scale 0.8** (146 × 205).
`cx` is the window's center; `step` = card width + the game's column gap.

| Item | Position |
|------|----------|
| Top row (stock, foundations, cells) | center y = 40 + 102 + 8 = 150 |
| First tableau card | center y = 150 + 205 + 40 = 395 |
| Column gaps | Klondike 34, FreeCell 26, Spider 14, Pyramid 14, Golf 34 |
| Column *i* of *n* | x = cx + (*i* − (*n* − 1)/2) × step |
| Klondike | stock over column 0, waste over column 1, foundations over columns 3–6; columns 0–6 |
| FreeCell | free cells over columns 0–3, foundations over 4–7; columns 0–7 |
| Spider | stock over column 9 (each deal still to come a stack 22 further left); completed runs from column 1, each 40 right of the last; columns 0–9 |
| Pyramid | row *r*, card *c* at x = cx + (*c* − *r*/2) × step, y = 150 + 92 *r*; stock, waste, removed pile at cx − 260, cx − 80, cx + 300, y = 150 + 6 × 92 + 205 + 44 |
| Golf | columns 0–6 starting at y = 150, cards 52 apart; stock and pile at cx ∓ 130, y = 150 + 4 × 52 + 205 + 44 + 60 |
| Bottom bar | center (cx, H − 40 − 38), 76 high |
| Commentator portrait | (40 + 70, bar top − 70 − 30), bubble opening to the right |

- **Columns** fan down: 24 per face-down card and 52 per face-up card. If a column would reach
  within 20 of the bar, both steps shrink by the same factor, to at least 6 and 20.
- **Klondike Draw 3:** the top three waste cards fan right 36 apart; the rest sit under the first.
  Other stocks are one stack, raised 1 unit (and 0.6 left) every 6 cards. Foundations, cells, and
  wastes are stacks.
- **Empty places** have a faint outline (dashed for foundations and free cells). An empty foundation
  shows a faint "A" (Klondike, FreeCell); an empty Klondike column a faint "K". The empty stock shows
  **↻** when a redeal is possible. Spider shows one outline, at the first foundation; Pyramid none
  for the pyramid.
- Nothing sits under the ☰ and ? buttons, and the cards after the deal stay inside the table and
  above the bar (tested for 3:2, 16:9, and 16:10).

### 8.3 Play
- **Tap** a card (on release, or on press with Card response Instant, spec 16 §3) to send it and the
  cards on it to their best place: a foundation (or Golf's pile) first, then a column with cards,
  then an empty column, then a free cell; within each, the higher move score. A card with nowhere to go
  shakes. Tap the stock (or its empty place) to draw, deal, or redeal.
- **Drag** a card (12 units of movement starts a drag) to choose the place: it and the cards on it
  follow the finger, and on release go to the nearest pile within 0.8 card heights (measured from the
  pile's top card, or its place if empty) that takes them, else settle back.
  - **Highlight matches** (setup option, D-108): while cards are dragged, whatever they would go onto
    if let go there glows with a pulsing white ring (0.45 s each way, starting at its brightest so it
    shows at once; unlike Hint's steady gold and the Pyramid choice's blue). It is the top card of that pile, or its empty place (an empty
    column, free cell, or foundation). In Pyramid, it is the partner card that makes 13, or for a
    King, the discard pile. The glow moves as the cards move, goes away when they are over nothing
    that takes them, and ends when they are let go.
- **Pyramid:** tap a King to remove it; tap one card (it glows blue) and then its partner, or drag one
  onto the other. A covered card shakes.
- **Bottom bar:** the game's name ("Klondike · Draw 3", "Spider · 2 suits"), **Moves N**,
  **Time m:ss**, and the buttons **Undo**, **Hint**, and **Finish** (shown only when Finish is possible).
  - **Undo** returns to the position before the last move, as many times as wanted (the move count
    goes back too).
  - **Hint** makes the suggested move's cards and destination glow gold for 1.5 s.
  - The clock starts with the first move and stops while the game is paused or a dialog is open.
- **No more moves** dialog (when stuck): "There are no helpful moves left. Undo some moves to try
  another way, or end this game." with **Undo** (if any move was made), **Keep playing** (Klondike and
  Spider only, where "stuck" is a judgment), and **End game**.
- **Pause menu** (spec 12 §6): Resume, Rules, Sound, Settings, **Give up** (once a move has been
  made), New game, Main menu. Give up ends the game as not won.
- **Game over:** after a win, the fireworks first (§8.5). Then "You win!" or "Game over", then "Time m:ss · N moves", "*d* of *t* cards cleared"
  (not won), "New best time!" (a win faster than the previous best), the KardCoins award, and
  **Play again** (same choices, new deal) / **Main menu**.

### 8.4 Timing (ms)
| What | Value |
|------|-------|
| Before the deal | 900 with a shuffle sound (200 without) |
| Deal | cards fly row by row, 22 apart, each flight 300; a deal sound every third card |
| A move | the player's card flight (spec 16 §3: 280 / 140 / 80) |
| Undo | the hand-closing time (220 / 110 / 80) |
| Finish | one card every 110, each flight 200 |
| Hint glow | 1500 |
| Demo player | 420 between moves (× Game speed) |

**Sounds:** a card onto a foundation, a completed run, or a pair: `card.collect`; a draw or deal:
`card.deal`; a redeal: `card.pass`; any other move: `card.place`; Undo and selecting a Pyramid card:
`card.select`; the deal: `card.shuffle`.

### 8.5 Win fireworks (D-107) [Confirmed]
A win is celebrated before the game-over dialog: 0.5 s after the last card lands, the table dims and
fireworks go off over it. The design is FreeKards' own (the owner chose it over a bouncing-card cascade
because it copies no other game).
- **Dimming:** a dark blue-black shade fades in over the table (0.6 s), lighter in the middle; the
  cards and the commentator's speech stay visible through it.
- **Rockets:** for 5.5 s, rockets rise from random places along the bottom edge (15–85% of the
  width), each leaving a short glowing trail, and burst between 15% and 42% of the table's height.
  The next rocket follows 0.55–0.9 s later, except that every third one comes right behind the one
  before (0.25 s).
- **Bursts:** the rockets take turns through the suits: ♥ red, ♦ gold, ♠ silver-blue, ♣ mint, each in
  three shades. Every other burst is **shaped like its suit**: its 90 sparks fly out along the suit's
  outline, so the burst draws a heart, diamond, spade, or club in the sky. The others are round bursts
  of 70 sparks. Sparks slow down, drift down a little, twinkle near the end, and fade over 1.2–1.8 s.
  Ten large suit symbols tumble out of every burst and fade over about 2 s.
- **End:** when the last sparks have faded (about 8.5 s in all), the shade and the fireworks fade
  away (0.7 s) as the game-over dialog opens.
- **Skip:** a tap or click anywhere, Space, Enter, or Esc ends the show at once and opens the dialog
  (Esc here does not open the pause menu).
- The fireworks are silent; the commentator's win line plays over them. A game that is not won has no
  fireworks.

## 9. KardCoins and statistics (D-106)
- **A win** pays by variant: Klondike Draw 1 **60**, Draw 3 **100**, FreeCell **50**, Spider 1 suit
  **40**, 2 suits **90**, 4 suits **150**, Pyramid **60**, Golf **100**.
- **A game not won** (given up, or ended from No more moves) pays round(win × 0.25 × progress), so a
  game given up at once pays nothing. No history entry is added for 0.
- **History entries:** "Klondike (draw 3): won", "Golf: 14 of 35 cards cleared".
- **Award breakdown:** "Win: Klondike (draw 3)" or "Good try: 14 of 35 cards cleared".
- **Leaving** through New game or Main menu without giving up is an abandoned game: not recorded.
- **Statistics per variant:** games played, games won, current and best win streak, best time
  (seconds) and fewest moves in a win, KardCoins earned. On My stats, the **Solitaire** tab has a row
  per variant ("won 3 of 7 · best 4:12", or "—") and "KardCoins earned in Solitaire".
- After every recorded game, every regular plays a background round (spec 15 §6.2); the commentator
  isn't playing.

## 10. The commentator (D-106)
- With the **Commentator** setting On (spec 16 §7), one character watches: the one chosen on the setup
  screen, or a random one (seeded by the game seed). With it Off, nobody is at the table.
- The commentator speaks through the usual director (spec 08 §Who speaks) from dialogue seat 1, with
  these triggers (weights): `solitaire.start` (0.8) after the deal; `solitaire.milestone` (0.5);
  `solitaire.almost` (0.8), once a game, on the move that first takes progress to 75% or more;
  `solitaire.undo` (0.3); `solitaire.hint` (0.3); `solitaire.stuck` (1.0); `solitaire.won` (1.0);
  `solitaire.gave_up` (1.0); and the shared `idle.human` after 45 s without a move, then every 90 s.
  One move speaks at most one trigger: won, else almost, else milestone.
