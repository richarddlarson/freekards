# 21 — Kings Corners (core spec, engine-neutral)

Status: rules **[Confirmed]** by the owner (D-113); the computer player, screens, stats, KardCoins,
and dialogue were chosen by the assistant and **[Confirmed]** by the owner after play-testing
(D-114 to D-116, 2026-11-30). Shared conventions (card ids,
seats, random numbers, state-machine shape) are in `10-core-logic.md`.

**Name:** Kings Corners (the owner's choice, 2026-11-29; also known as Kings in the Corner or King's
Corner). **Sources:** the rules agree across Pagat ("Kings Corners", mainly from Sam Oppenheim),
Wikipedia ("Kings in the Corner"), and Bicycle ("Kings Corner"). Where they disagree (when to draw,
and whether a card that can be played must be played), FreeKards offers both as setup options (§3).

## 1. Players and cards
- **2 to 4 players:** the player (player 0) and 1 to 3 computer players, in clockwise order (spec 10
  §2). With 2 players the computer sits North; with 3, West and East; with 4, West, North, East.
  "Next player" = (player + 1) mod players.
- One standard 52-card deck, no jokers. **Aces are low:** K Q J 10 9 8 7 6 5 4 3 2 A.
- **Fits:** a card fits on another if it is **one rank lower and the opposite color** (red = ♥ ♦).
  Nothing fits on an Ace.

## 2. The deal
- The computer on the player's right (player n − 1) deals the first hand, so the player plays first.
  The deal then passes to the left (dealer + 1) every hand.
- Shuffle with the game's generator. Deal **7 cards** each, one at a time from the top of the deck,
  starting with the player on the dealer's left: card *k* goes to player (dealer + 1 + k) mod n.
- Then the next four cards are turned face up as the **foundation piles** North, East, South, West
  (pile indexes 0–3). The four **corner piles** NE, SE, SW, NW (indexes 4–7) start empty. The rest is
  the face-down **stock** (52 − 7n − 4 cards: 34, 27, or 20).
- The player on the dealer's left plays first.

## 3. A turn (D-113)
On their turn a player may make **any number** of these moves, in any order:
1. **Build:** play a card from the hand onto a pile whose top card it fits.
2. **Corner:** play a **King** from the hand into an empty corner.
3. **Space:** play **any** card from the hand into an empty foundation space (N, E, S, W).
4. **Move a pile:** move a whole pile onto another pile whose top card its **bottom** card fits; or
   move a foundation pile whose bottom card is a **King** into an empty corner (this is how a King
   dealt into the cross reaches a corner). A pile never moves into an empty foundation space, and a
   corner pile never moves (nothing fits on a King).

Then the turn ends. Two setup options decide how (the sources disagree, so the player chooses):
- **Draw: End of turn** (default; Pagat, Wikipedia): after playing, the player **draws one card**,
  which ends the turn. Drawing without playing is allowed.
  **Start of turn** (Bicycle): the player draws one card **first** (no other move until then), then
  plays, then **ends the turn**.
  In both, once the stock is empty there is no draw, and the player simply ends the turn.
- **Playable cards: Optional** (default; Pagat): a player may keep cards that could be played.
  **Must be played** (Wikipedia): a player can't finish the turn (draw at the end, or end it) while
  any card in their hand can be played anywhere, including into an empty space (any card fits
  there). Moving piles is never required.

## 4. End of a hand, scoring, and the game
- A hand ends **at once** when a player plays their last card (**goes out**); the turn doesn't finish.
- A hand is **blocked** when the stock is empty and every player in a row ends a turn without playing
  a card from their hand or drawing (pile moves don't count). It then ends as if nobody went out.
- **Penalty points:** each card left in a hand counts **1**, each **King 10**. The player who went out
  scores 0. Scores add up from hand to hand.
- **Game length** (setup option): to **25** points (default), to **50**, or **one hand**. The game ends
  after the hand in which someone reaches the target (or after the single hand). The **lowest score
  wins**; places use standard competition ranking, so tied players share a place (and a tie for
  lowest is a shared win).

## 5. Logic events
Every event carries `type`, `player` (acting player, or none), `cards`, and `scores` (snapshot).

| Event | When | Player | Cards | Extra |
|-------|------|--------|-------|-------|
| `hand_started` | After the shuffle | dealer | — | `handNumber` |
| `cards_dealt` | After dealing | — | the four foundation cards | |
| `drew` | A draw | drawer | the card | |
| `played` | A card from the hand | player | the card | `pile`, `kind` (`build`, `corner`, `space`), `left` (cards left in the hand) |
| `moved` | A pile moved | player | the pile's cards | `from`, `to` |
| `turn_ended` | The turn passes (after an end-of-turn draw, or End turn) | player | — | `played`: cards played from the hand this turn |
| `went_out` | A hand emptied | player | — | |
| `hand_blocked` | §4 | — | — | |
| `hand_scored` | End of every hand | who went out, or none | — | `result`: how it ended, who went out, the cards left and the points, by player |
| `game_won` | `continue` once the game is over | the first winner | — | `result`: winners, places |

Phases: `deal` → `play` → `hand_over` → `continue` → `deal` or `game_over`. An action in the wrong
phase, out of turn, or against the rules is rejected and changes nothing.

## 6. Computer player (D-114)
Sees only its own hand and the table (other hands are only counted). Each player has its own seeded
generator. It returns one action at a time, in this order of preference:
1. Draw first, if the start-of-turn draw is owed.
2. A **King** into an empty corner.
3. A **pile move** (each one frees a foundation space for a card from the hand): onto a corner first,
   then the longest pile. Each possible move is overlooked for the turn with chance
   **0.5 × (1 − skill)**, decided once per move per turn.
4. A **build**, preferring the card with the longest chain the hand could keep building on it (the
   next lower card of the other color in the hand, and so on), then a corner pile. With Playable
   cards: Optional, each build is overlooked for the turn with chance **0.2 × (1 − skill)**.
5. **Fill an empty foundation space**: a skilled turn (a roll below skill, once per turn) picks the
   card with the longest chain below it, then the highest rank (never a King, which has a corner);
   otherwise a random card.
6. Otherwise finish the turn (draw, or end it).

**Measured** (AI-only games to 25, 150 per row, all players at the same skill; very few hands are
ever blocked):

| Players | Skill | Hands per game (draw at end / start) | Turns per hand (end / start) |
|---------|-------|--------------------------------------|------------------------------|
| 2 | 0.30 / 0.55 / 0.80 | 8.5 / 8.1 / 8.1 and 13.3 / 12.8 / 13.4 | 26.0 / 24.2 / 22.4 and 24.5 / 22.9 / 21.4 |
| 3 | 0.30 / 0.55 / 0.80 | 6.3 / 6.2 / 5.9 and 9.8 / 9.5 / 9.6 | 18.1 / 16.3 / 14.8 and 16.8 / 14.7 / 13.3 |
| 4 | 0.30 / 0.55 / 0.80 | 5.5 / 5.2 / 5.3 and 8.4 / 8.4 / 7.8 | 13.2 / 11.6 / 10.5 and 11.5 / 10.3 / 8.7 |

Head to head (2 players, 400 games, seats alternating): skill 0.95 beats 0.1 in 99% of games (94%
with Must be played), 0.8 beats 0.55 in 68% (68%), and 0.8 beats 0.3 in 89% (82%). With 4 players,
one 0.8 player against three 0.3 players wins 51% (25% would be no edge). Drawing at the start of the
turn makes hands go to more cards, so games last more hands. The simulation test checks that games
with every player count and option finish with all 52 cards accounted for and consistent scores, and
that a strong player beats a weak one more than 55% of the time.

## 7. Screens (D-115)
### 7.1 Setup
Titled **Kings Corners**. Rows: **Players** (2 | 3 | 4, default 4), **Game to** (25 points | 50 points
| One hand), **Draw** (End of turn | Start of turn), **Playable cards** (Optional | Must be played),
then a note explaining the two choices in a sentence each ("Play as many cards as you like, then draw
one card to end your turn. You may hold back cards that could be played."), **Difficulty** (Easy |
Medium | Hard), and **Opponents**: **Random** and the roster grid, as on the Hearts setup. Picks are
labeled with their seat (Opponent; West, East; West, North, East); with 2 players a tap replaces the
pick. Fewer players drops the extra picks. **Deal!** needs Random or a full set of picks.
**Back** | **Rules** | **Deal!**. The choices are saved in the active profile (spec 15 §2).

### 7.2 Table layout
Logical units on the reference table (spec 11), element centers. `cx = W/2`, `cy = 0.425·H`. Menu
button, score panel, portraits, and the computer players' face-down hands are as in Hearts (spec 12
§2), at the seats of §1.

| Element | Position / size |
|---------|-----------------|
| Stock | (cx, cy), scale 0.58, face down, rising 1 unit every 4 cards |
| Piles | a 3 × 3 cross around the stock: columns cx − 400, cx, cx + 400; rows cy − 215, cy, cy + 215. N top middle, E right middle, S bottom middle, W left middle, the corners in the corners. Scale 0.58 |
| A pile's cards | fanned to the right, newest on top, **centered on the pile's place**, 28 apart, squeezed so the pile is at most 380 wide (13 cards) |
| Empty pile | an outline the size of a pile card; a corner shows a large **K** |
| Player's hand | as South in Hearts (full size, along the bottom), sorted by suit (spec 10 §1) with the Ace low; the Card order setting applies |
| Selected card | lifted 44; a selected pile rises 18 |
| "You" plate | x = 120, level with the hand |
| Action bar (prompt + button) | centered on cx, 52 above the top of a lifted card |
| Toasts | (cx, cy + 108), between the stock and the South pile |

### 7.3 Playing
- **Tap a card in the hand:** if it fits nowhere, it shakes ("The 6♥ doesn't fit anywhere right
  now"). If it has one place, it plays there at once (all empty corners count as one place for a
  King; it takes the first: NE, SE, SW, NW). Otherwise it lifts, and every place it fits **glows**
  (the pulsing white of spec 20 §8.3); the prompt reads "Where does the 10♠ go? Tap a glowing pile".
  Tap a glowing pile or space to play, the card again to put it back.
- **Drag** a hand card onto a pile (dropped within 170 of its place) to play it there; the places it
  fits glow while dragging.
- **Tap a foundation pile** to move it: with one place it moves at once; otherwise it rises, the places
  glow, and the prompt reads "Move this pile where? Tap a glowing pile". A pile that can't move
  shakes, with "This pile can't move anywhere right now" (or "Corner piles stay put…").
- **Drag a foundation pile** (D-125): pressing any of its cards and moving past the drag threshold
  (spec 16 §3) picks up the whole pile, which follows the pointer with its fan intact while the places
  it can go glow. Released with the pile's center within 170 of a glowing place, it moves there (an
  empty corner it was dropped on, not the first one); anywhere else it slides back. A pile that can't
  move doesn't lift, and the release counts as a tap (it shakes, as above). Like dragging a hand card,
  this needs a Card response that plays on release.
- **The button:** **Draw a card** (or tap the stock) while the draw ends the turn; **End turn** when
  the stock is empty or the card was drawn at the start. With **Must be played**, tapping it while a
  card can still be played shakes that card ("Play the 7♥ first: every card that can be played must
  be"), or makes the empty spaces glow.
- **Prompt:** "Play cards onto the piles, then draw a card to end your turn", or "Play what you can,
  then end your turn" (prefixed "The stock is empty." when it is).
- **Start-of-turn draw:** the player's card is drawn for them when their turn starts.
- **Computer turns:** a short think, then each move 450 ms (× Game speed) apart, flying 400 ms. A
  pile move shows a toast ("Coach moves a pile").
- **Score panel:** "Kings Corners · to 25" (or "· 1 hand"), then each player's cards in hand and
  score; footer "Hand N · Stock N".
- **End of a hand:** a toast ("You went out!", "Dot went out!", or "Nobody can play: the hand is
  over"), the computer players' cards turn face up where they are, and after 1600 ms (× Game speed)
  the **Hand N results** dialog: Player / Cards left / Kings / This hand / Total, the note "Each card
  left in a hand counts 1 point, and each King 10. Lowest score wins.", and **Next hand** (or
  **Final results**).
- **Game over:** "You win!", "You tie for the win!", "Dot wins!", or "Dot and Coach tie for the win!";
  a table of Place / Player / Score, lowest first; the KardCoins award ("1st place: 100 × 1.5 (Medium)
  × 0.5 (one hand) · Going out +10"); **Play again** and **Main menu**.
- Speech bubbles, faces, idle comments, the pause menu, Rules, Sound and Settings mid-game, Game speed
  and Card response all work as on the other tables (spec 12 §3–§6, §10).

## 8. Statistics and KardCoins (D-116)
Spec 15 §2 and §3: games played and won, win streaks, hands played and hands the player went out,
Kings the player put into corners, the best (lowest) final score in a game to 25 or 50, and KardCoins
earned. The payout is by finishing place and player count × difficulty × game length, plus 5 per hand
the player went out. Each computer opponent is credited for its own place the same way (spec 15 §6.2).

## 9. Dialogue
Spec 08 §Kings Corners triggers: Kings into corners, big turns, last cards, going out, a King stuck in
a hand, and blocked hands. Every character has 2 lines for each: 144 lines, voiced like the others.

## 10. Variants for later
Noted from the sources, not built (the owner, 2026-11-29: "The item 7 variants can be left for
later"). Each could become a setup option:
- **Chips and pot:** everyone antes; a player who only draws pays another chip; the first out takes
  the pot plus a chip per card (10 per King) from each other player. Could be played for KardCoins.
- **Other scoring:** pip values (Aces 25, pictures 10, others face value; to 100 or 250), 50/10/5,
  10/5/1, or a bonus for completing a corner pile down to the Ace.
- **Draw two** cards per turn instead of one.
- **Build corners by suit** (or every pile by suit), and building the original four piles upward.
- **Four-card deal:** the game can't end until the stock is gone.
- **Two jokers** as wild cards.
- **Corner collection:** whoever completes a corner collects it; most corners wins.
- **Draw until playable** (Wikipedia's alternate draw), and a 3-point penalty for holding a King
  that could have been played.
