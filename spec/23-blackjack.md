# 23 — Blackjack (core spec, engine-neutral)

Status: the shape of the game **[Confirmed]** by the owner (D-120: 0 to 4 regulars against a house
dealer, bets made by tapping chips, a Hint button, the standard rules with three setup options). The
details below were chosen by the assistant and are **[Proposed]** until the owner has play-tested them
(D-121 to D-124). Shared conventions (card ids, random numbers, state-machine shape) are in
`10-core-logic.md`; chips, buy-ins, and the regulars' KardCoins work as in poker (spec 19 §3, §4.3;
spec 15 §6).

**Rules source:** the common American casino game (dealer's hole card, the dealer checks for
blackjack, late surrender as an option), as described by Wizard of Odds and Pagat. Nothing here copies
another program's look or text.

## 1. Rules (D-120)
### 1.1 A round
- **Players:** the player (seat 0) and 0 to 4 regulars (seats 1–4), each playing their own hands
  against the **dealer** (the house, who has no character or voice). Seats play in table order, the
  dealer's left first: as the player sees the table, far right, near right, the player, near left,
  far left (seats **3, 1, 0, 2, 4**).
- **Cards:** a **shoe** of 1, 2, or 6 standard decks (§1.2), shuffled together with the game's
  generator. Before a round's deal, the shoe is reshuffled from fresh decks when fewer cards are left
  than **max(⌈25% of the shoe⌉, 6 × (hands betting + 1))** (the cut card). If the shoe still runs out
  during a round, the discards are shuffled into a new shoe (nothing on the table is reshuffled).
- **Values:** 2–10 as marked, J Q K 10, an Ace 11 or 1. A hand's total counts one Ace as 11 when
  that doesn't pass 21; such a hand is **soft**. Two cards making 21 is a **Blackjack** (a natural),
  except in a hand made by splitting.
- **Order:**
  1. Every seat with chips bets: at least the table minimum, at most the maximum and its chips (§2).
     A seat that can't cover the minimum doesn't play (between rounds it buys more chips or leaves,
     §4.5).
  2. Deal one card at a time, face up, to each betting seat in order, then one face up to the dealer;
     again to each seat, then the dealer's **hole card** face down.
  3. **Insurance:** if the dealer's up card is an Ace, each seat in order that can afford it is asked
     whether to take insurance: a side bet of **half its bet, rounded down** (at least 1), paying
     **2 to 1** if the dealer has a Blackjack. A seat with a Blackjack is offered the same bet under
     the name **even money**.
  4. **The peek:** with an Ace or a 10-value card up, the dealer checks the hole card. With a
     Blackjack it is turned over at once and the round is settled: every hand loses except a player
     Blackjack, which pushes. Otherwise lost insurance is taken and play goes on.
  5. Each seat plays its hands in order. A Blackjack plays no further. A hand's choices:
     - **Hit:** take a card. Over 21 is a **bust**: the bet is lost at once.
     - **Stand:** take no more cards.
     - **Double:** on the first two cards of any hand (a split hand too), add a bet equal to the
       hand's bet and take exactly one card.
     - **Split:** with two cards of the same **value** (two 8s, or a King and a Queen) and fewer than
       **4 hands**, add an equal bet and make two hands of one card each. The first gets its second
       card at once; each later hand gets its second card when its turn comes. Split **Aces** get one
       card each and stand; they can't be split again. A split hand's 21 is not a Blackjack.
     - **Surrender** (only with the option on): on the first two cards of an unsplit hand, after the
       peek, give up the hand and get back **half the bet, rounded up**.
     - A hand that reaches 21 stands by itself.
  6. **The dealer** turns over the hole card. If any hand is still waiting on the dealer (not busted,
     surrendered, or a Blackjack), the dealer draws while the total is under 17, and also on a soft 17
     with the "dealer hits soft 17" option. Otherwise the dealer draws nothing.
  7. **Settle** each hand, seats in order: a Blackjack (against no dealer Blackjack) is paid
     **3 to 2, rounded up** (bet 5 wins 8); a higher total than the dealer's, or any total when the
     dealer busts, wins **even money**; the same total **pushes** (the bet comes back); a lower total
     loses.
- The house pays and collects: chips at the table are **not** conserved, unlike poker. Every chip
  moved is in the events, so a round's result for each seat is exactly its chips back minus its chips
  put in (tested).

### 1.2 Rule options (D-120)
Chosen on the setup screen and printed on the felt (§4.2):
| Option | Choices | Default |
|--------|---------|---------|
| Decks | 1, 2, 6 | 6 |
| Soft 17 | Dealer stands (on all 17s), Dealer hits (soft 17) | Dealer stands |
| Surrender | Not allowed, Allowed (late) | Not allowed |

### 1.3 Logic events
`bet_placed {seat, amount, previous}`, `round_started {round}`, `shuffled {midRound}`,
`card_dealt {seat (−1 = dealer), hand, card, faceUp}`, `insurance_offered`,
`insurance {seat, amount (0 = declined)}`, `dealer_peeked {blackjack}`,
`insurance_settled {seat, amount, won, paid}`, `turn {seat, hand}`,
`move {seat, hand, move, before, total, soft}`, `split {seat, hand, newHand, amount}`,
`doubled {seat, hand, amount}`, `surrendered {seat, hand, refund}`, `busted {seat, hand}`,
`hole_revealed {card}`, `dealer_done {total, bust, blackjack}`,
`settled {seat, hand, outcome, bet, paid, doubled}` (outcome: blackjack, win, push, lose, bust,
surrender), `round_over {result}`, `sat {seat, chips}`, `left {seat, chips}`.
Actions: `bet {seat, amount}` (0 takes the bet back), `deal`, `insurance {seat, take}`,
`hit | stand | double | split | surrender {seat}`, `sit {seat, chips}` (also tops up a seated player
who can't cover the minimum), `leave {seat}`.

## 2. Stakes, buy-in, and cashing out (D-121)
| Stakes | Bets | Buy-in | Minimum buy-in |
|--------|------|--------|----------------|
| Low (`low`) | 5 to 50 | 100 | 25 |
| Medium (`medium`) | 10 to 100 | 200 | 50 |
| High (`high`) | 25 to 250 | 500 | 125 |

At every level the maximum is 10 minimum bets, the buy-in 20, and the minimum buy-in 5. Sitting down,
buying more chips, regulars coming and going, saving after every round, cashing out, and returning
chips from a game the app closed in the middle of all work as in poker (spec 15 §6.3), with the
table saved as the profile's blackjack table. History entries read "Blackjack: sat down (Low
stakes)", "Blackjack: more chips", "Blackjack: cashed out", "Blackjack: chips returned from an
unfinished game".

## 3. Basic strategy (D-122)
The **Hint** button and the computer players use the same table: the best move given the hand and the
dealer's up card, for the table's rules (doubling after a split is always allowed). Checked in order:
1. **Surrender** (when allowed, on two cards, not a pair of 8s): hard 16 against 9, 10, Ace; hard 15
   against 10; with "dealer hits soft 17", also hard 15 and hard 17 against an Ace.
2. **Pairs** (when a split is allowed): always split Aces and 8s; 9s against 2–6, 8, 9; 7s against
   2–7; 6s against 2–6; 4s against 5–6; 2s and 3s against 2–7. Never 5s or 10s (they play as hard 10
   and 20).
3. **Soft totals:** soft 20–21 stand; soft 19 stands (doubles against 6 when the dealer hits soft 17);
   soft 18 doubles against 3–6 (and 2 when the dealer hits soft 17), stands against 2, 7, 8, hits
   against 9, 10, Ace; soft 17 doubles against 3–6, else hits; soft 15–16 double against 4–6; soft
   13–14 double against 5–6; two Aces that can't be split hit.
4. **Hard totals:** 17+ stand; 13–16 stand against 2–6, else hit; 12 stands against 4–6; 11 doubles
   against 2–10 (also against an Ace with 1–2 decks or when the dealer hits soft 17); 10 doubles
   against 2–9; 9 doubles against 3–6 (2–6 with 1–2 decks); 8 or less hits.
5. When the chosen move isn't allowed: a double becomes a hit (a stand on soft 18 and 19).

Measured (`tests/logic/blackjack/sim.test.ts`, 180,000 rounds, flat bets): basic strategy returns
−0.45% with 6 decks (the house edge), −0.47% when the dealer hits soft 17, +0.15% with one deck (the
3-to-2 rounding up helps a little), −0.53% with surrender.

## 4. Screens (D-121)
### 4.1 Setup
- Reached from **Play Blackjack** on the main menu (spec 12 §1). Title "Blackjack". Rows:
  - **Stakes:** Low · Medium · High, with a note as on the poker setup ("Bets 5 to 50 · You sit down
    with 100 of your 500 KardCoins", or in red "… You need at least 25 KardCoins to sit down (you
    have 20)", which disables **Sit down**).
  - **Decks:** 1 · 2 · 6. **Soft 17:** Dealer stands · Dealer hits. **Surrender:** Not allowed ·
    Allowed.
  - **Difficulty:** Easy · Medium · Hard.
  - **Regulars:** Just me · 1 · 2 · 3 · 4 (default 2).
  - **Who** (hidden with Just me): **Random** or that many chosen regulars, tiles showing each
    regular's KardCoins as on the poker setup; one short of the minimum buy-in is dimmed and marked
    "Short on coins". Picks are labeled with their seat: Your right, Your left, Far right, Far left
    (seats 1–4). With Random, regulars who can afford the stakes are chosen at random (fewer if not
    enough can).
- Buttons: **Back**, **Rules**, **Sit down**. The choices are saved in the profile (spec 15 §2).

### 4.2 The table
Positions are in reference units (spec 11), from `blackjackLayout`; spots are measured up from the
bottom of the window, so extra height goes into the middle of the felt.
- **The dealer** at the top center: cards at y **215**, scale **0.8**, **86** apart side by side and
  re-centered as cards arrive; a "Dealer" plate **140** above them and the dealer's total **132**
  below. The total shows the up card's value until the hole card turns over.
- **The shoe** (a dark wooden box with a card back sticking out) **430** right of the center at y
  **200**; the **discard tray** (a dashed outline, showing a face-down pile once cards are in it) as far
  to the left. The tray empties when the shoe is reshuffled.
- **The felt's printing**, centered at y **470**, curving along the table: "BLACKJACK PAYS 3 TO 2"
  (52 px, bold, gold at 50%) and under it "DEALER STANDS ON ALL 17s · INSURANCE PAYS 2 TO 1" (or
  "DEALER HITS SOFT 17 · …"; 26 px, white at 38%).
- **Five betting spots** (rings 144 across, gold at 45%; faint for an empty seat): the player's in the
  middle **400** above the bottom; near right and near left **480** to the side and **460** up; far
  right and far left **820** to the side and **640** up. While the player bets, her ring glows.
- **Hands:** a hand's first card sits **168** above its spot (the player's cards at scale **0.8**, the
  regulars' at **0.62**, measured at the player's scale and shrunk with the regulars'). Each further
  card moves **30** up and **32** outward: to the right in the middle and on the right, to the left on
  the left side, so every hand fans away from the middle; regulars' fans move only 0.6 as far
  sideways. Split hands sit side by side **225** apart (scaled), centered on the spot, except that the
  far seats add hands toward the middle; with 3 or more hands the cards shrink to 0.85.
- **Totals and results:** a dark pill (26 px bold) beside each hand's first card, on the side away from
  its fan, **14** from the card: "Soft 17", "20", "Blackjack" (gold). The hand being played is outlined
  in gold. At the end of a round it shows the result: "Blackjack! +8", "Win +10" (gold), "Push"
  (blue), "Lose", "Bust", "Surrender" (dark red).
- **Bets** sit in the spot (a split hand's bet under that hand); **insurance** beside the spot, toward
  the middle. Chips here are drawn at **0.7** of the poker size (spec 19 §4.3), stacks and flights too.
- **Regulars:** portrait **188** below their spot; chips **165** beside the portrait (outward for the
  near seats, toward the middle for the far ones) and **62** lower, with the amount under them. Speech
  bubbles open outward from the near seats and toward the middle from the far seats.
- **The player:** the "You" plate under her spot; her chips **270** right of the spot and **130** lower
  (no amount; the chip meter shows it). The **chip meter** (spec 19 §4.2) sits in the bottom-left corner
  (x **240**, **92** above the bottom); it warns below 3 minimum bets.
- **The prompt and buttons** at the bottom center: the buttons **76** above the bottom, the prompt
  **84** above them.
- **Score panel:** "Blackjack", "Bets 5 to 50 · 6 decks", each seated player's name and chips, and
  "Round N". Toasts and center messages appear **120** below the felt's printing.

### 4.3 Betting
- After the previous round is cleared, each regular bets in play order (chips fly from their stack to
  their spot, 260 ms apart), then the player.
- The prompt reads "Place your bet · 5 to 50" (the maximum is capped by her chips), then "Bet 30", or
  "Bet 3 · the minimum is 5". Below it: a tray of chips (**1, 5, 25, 100, 500**, those up to the table
  maximum; 96 across), then **Clear** (with a bet) or **Rebet N** (last round's bet, if she can still
  afford it), **Deal** (once the bet reaches the minimum), and **Leave table**.
- Tapping a chip adds it: a chip of that value flies from her stack to her spot. A chip that would go
  over the maximum or her chips is dimmed. Clear flies the bet back to her stack; Rebet flies the whole
  bet at once.

### 4.4 Playing
- **Insurance:** "The dealer shows an Ace · Insurance costs 5 and pays 2 to 1" with **Insurance 5** and
  **No insurance**; with a Blackjack, "You have Blackjack · Take even money?" with **Even money** and
  **No thanks**. A regular who takes it: toast "<Name> takes insurance".
- **Moves:** the prompt names the hand and the dealer's card ("Soft 17 · The dealer shows a 6";
  "Hand 2: 14 · …" with split hands). Buttons for the legal moves only: **Hit**, **Stand**,
  **Double (10)**, **Split (10)**, **Surrender** (secondary), and **Hint** (secondary).
- **Hint** (D-122): the prompt becomes "… · Basic strategy says: Double" and that button glows gold. The
  Hint button is then disabled for that decision.
- Toasts for regulars' moves: "<Name> splits", "<Name> doubles down"; "A fresh shoe" or "The dealer
  shuffles the discards"; "The dealer checks for Blackjack… no Blackjack"; "The dealer busts!" and
  "The dealer has Blackjack".
- **Paying out:** all hands at once: losing bets fly to the dealer, winnings fly from the dealer to the
  bet, then everything won or pushed flies to the seat's stack. A bust is taken as soon as it happens,
  and a surrender's half is taken and half returned at once.
- **Pause menu:** Resume, Rules, Sound, Settings, **Leave table**. While betting it leaves at once;
  during a round the player stands on every remaining hand (and declines insurance), then leaves
  after the round ("You'll leave after this round").

### 4.5 Between rounds
After a 1.4 s pause (× Game speed) the cards sweep to the discard tray and the badges and bets clear.
A regular who can't cover the minimum bet buys more chips with chance equal to their risk trait (if
they can afford the minimum buy-in; toast "<Name> buys more chips"), otherwise leaves ("<Name> leaves
the table") and another regular who can afford it, at random, may take the seat ("<Name> sits
down"), as in poker (spec 19 §3.3). The player who can't cover the minimum sees "You're out of chips"
(or "3 chips won't cover the 5 minimum") with **Buy N chips** and **Leave table**. Leaving shows the
same dialog as poker: "Nice session!" / "Breaking even" / "Better luck next time", the result counting
up, and "Sat down with 100, left with 145 · 12 rounds, won 5 · 2 Blackjacks".

### 4.6 Timing and sounds
| Moment | Animation | Sound |
|--------|-----------|-------|
| Sitting down, buying chips | stacks build chip by chip (spec 19 §4.3), chips 40 ms apart, 220 ms drops, seats 300 ms apart | `chips.stack` |
| A bet, an added chip | stack → spot, 420 ms (a tapped chip 294 ms) | `chips.bet` |
| New shoe | toast, 900 ms | `card.shuffle` |
| Opening deal | cards from the shoe one after another, 160 ms apart, 300 ms flights, turning face up on the way | `card.deal` |
| A hit, a dealer card | 320 ms flight; the dealer waits 650 ms (× Game speed) before each card after the hole card | `card.deal` |
| Split | the cards part, 320 ms, then the new bet flies | `card.place`, `chips.bet` |
| Double | stack → spot, 420 ms | `chips.raise` |
| Hole card | 300 ms pause, then a flip (130 ms each half), then 390 ms | `card.place` |
| Pay out | dealer ↔ spots, then spots → stacks, 420 ms each | `chips.win` (or `chips.collect` if nothing was won) |
| Clearing the table | cards → discard tray, 380 ms | `card.collect` |

Computer players "think" for the usual time before each decision (spec 12 §3, × Game speed).

## 5. Computer players (D-123)
A regular sees its own cards and the dealer's up card. Effective skill and risk come from the character
model (spec 08). Each has its own seeded generator.
- **Betting:** the usual bet is the minimum × (1 + round(risk × 3)); with chance 0.3 × risk it is
  doubled for the round. Clamped to the table limits and the chips.
- **Insurance:** taken with chance (1 − skill) × 0.5 (it is a poor bet, so good players rarely do).
- **Moves:** with chance **skill**, basic strategy (§3). Otherwise a hunch: with chance **risk** a
  **bold** one (split any pair but 5s; double hard 9–11 and soft 15–18 against anything; hit anything
  under 17, and soft hands under 19), else a **careful** one (split only Aces and 8s; double only 11,
  and not against a 10 or an Ace; never hit 12 or more; stand on soft 18 and up). An illegal choice
  becomes a hit under 17 or a stand.

### 5.3 Measured
Flat bets, 4 players, 20,000 rounds each (return per chip bet): skill 0.3 loses 4.5–5.8%, skill 0.55
loses 2.9–4.3%, skill 0.8 loses 1.6–1.9% (more with higher risk). Tests check that a skill-0.9 table
loses less than a skill-0.2 one, and that basic strategy stays between −2% and +1%.

## 6. Statistics and KardCoins (D-124)
- Blackjack is a betting game: no award; what the player takes from the table is the result (spec 15
  §3). The regulars at the table settle with their chips and skip the background round; the others
  play one when she leaves (spec 15 §6.2).
- **Statistics** (a Blackjack tab on My stats): sessions, rounds won (of rounds played; a round is won
  when it ends with more chips than it started with), Blackjacks, biggest win (one round), best
  session, and KardCoins won or lost.

## 7. Dialogue (D-124)
Through the blackjack triggers (spec 08 §Blackjack triggers); running out of chips and sitting down
reuse the poker triggers `poker.busted` and `poker.sit_down`, whose lines are about chips. The session
opens with the shared `game.start` lines.

## 8. Demo
`#blackjack&seed=N[&autoplay&speed=N][&stakes=medium][&regulars=0-4][&decks=1|2|6][&h17][&surrender]`
opens a table (a demo never touches the player's coins); `#blackjack-setup` opens the setup screen.
