# 08 — Characters and Difficulty (core spec, engine-neutral)

Status: model **[Confirmed]** (D-010). Numbers and roster **[Proposed]**.

## Difficulty model
- A global **baseline**, chosen by the player in Settings and on the game setup screen:
  Easy = 0.30, Medium = 0.55, Hard = 0.80.
- Each character has a **skill adjustment** between −0.15 and +0.15.
- **Effective skill** = clamp(baseline + adjustment, 0.05, 0.98).
- Each game's AI uses effective skill to decide:
  - how often it picks its best-evaluated move instead of a plausible weaker one;
  - how much it remembers (for example, counting which cards have been played);
  - how far ahead it plans (for example, spotting or blocking a shoot-the-moon attempt).
  The per-game details are in each game's spec (Hearts: `06-hearts.md` §5).

## Personality
Each character has traits that affect **what they say** and, slightly, **how they play**:
- `chattiness` (0–1): how often they comment.
- `tone`: such as cheerful, grumpy, dry, competitive, or motherly.
- `risk` (0–1): play style, such as how readily they attempt to shoot the moon in Hearts or hit in Blackjack.

## Dialogue
- Dialogue is data: one JSON file per character, mapping **dialogue triggers** (below) to lists of
  lines. Every line has a stable id of the form `<characterId>.<trigger>.<n>`.
- Each line id maps to one pre-generated voice clip (D-005, D-048) at
  `assets/voices/<characterId>/<lineId>.opus`. A missing clip simply means a silent bubble.
- **How lines are said** (D-047, D-109): the text-to-speech engine spells out words in capitals and
  words with no vowels letter by letter ("Hmph" as "H-M-P-H"). So before a line is voiced, ALL-CAPS
  words are lowered, and words listed in `spec/content/voice-respellings.json` are respelled
  ("Hm" → "Hmm", "Hmph" → "Humph", "Tsk" → "Tisk"); the bubble keeps the original spelling. A test
  fails if any line has a vowel-less word that is neither respelled nor listed there as one the engine
  says well ("Hmm", "Psst"), so new lines can't bring the problem back.
- While a clip plays, the bubble stays up for max(2.5 s, clip + 0.6 s) and music is ducked (spec 13 §1).
  Tapping the bubble closes it and stops the clip.
- A comment is shown in a speech bubble next to the character's portrait, and its clip plays at the
  same time.

### Tone rules (apply to all writing)
- Funny, warm, and family-friendly. Teasing is gentle and never mean, crude, or insulting to the
  player. Characters make fun of themselves most of all.
- Humor comes from personality (grumpy, pompous, overconfident, and so on), never from mocking
  ethnicity, religion, disability, body type, or similar.
- Lines stay short enough to read in a bubble and to speak in about 5 seconds or less: at most 120
  characters, ideally under 80.
- Running jokes (Gus's goose, Bernie's cousin Darlene, Reginald's ancestors) are encouraged.

### Triggers [Confirmed] (implemented, D-036)
A trigger is `<scope>.<event>.<perspective>`, or `<scope>.<event>` where perspective doesn't apply.
**Perspective** is relative to the speaking character: `self` (it happened to the speaker),
`human` (it happened to the human player), or `other` (it happened to another computer player).

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `game.start` | A new game begins | 0.5 |
| `game.won.self` / `.human` / `.other` | Game over; the winner relative to the speaker | 1.0 |
| `hand.good.self` / `.human` | That player scored the fewest points this hand (Hearts) or otherwise did best | 0.3 |
| `hand.bad.self` / `.human` | That player scored the most points this hand | 0.4 |
| `idle.human` | The human has not acted for 20 s on their turn (at most once per 60 s) | 0.6 |
| `hearts.queen_taken.self` / `.human` / `.other` | `queen_of_spades_taken` | 1.0 |
| `hearts.queen_given.self` | The speaker played Q♠ onto a trick won by someone else | 0.7 |
| `hearts.hearts_broken.self` / `.other` | `hearts_broken` (`.other` covers the human too) | 0.3 |
| `hearts.jack_taken.self` / `.human` | `jack_of_diamonds_taken` (J♦ rule set) | 0.6 |
| `hearts.moon_shot.self` / `.human` / `.other` | `moon_shot` | 1.0 |
| `hearts.moon_blocked.self` / `.human` | `moon_shot_blocked`, from the near-shooter's side | 0.8 |
| `hearts.moon_block.self` | `moon_shot_blocked`, where the speaker was the blocker | 0.8 |
| `hearts.pass.received` | After the pass exchange, the speaker received cards from the human | 0.2 |

Later games add their own `<game>.*` triggers. A character with no lines for a trigger stays silent.

### Spades triggers [Confirmed] (implemented, D-074)
Spades is a partnership game, so its triggers use the perspectives **`self`** (the speaker),
**`partner`** (the speaker's partner, who is the player when North speaks), and **`opponent`**,
or, for team events, **`us`** (the speaker's team) and **`them`**.

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `spades.bid_nil.self` / `.partner` | `bid_made` with a Nil bid (not spoken by the bidder's opponents) | 0.6 |
| `spades.nil_failed.self` / `.partner` / `.opponent` | `nil_failed` (the Nil bidder took a trick) | 0.9 |
| `spades.nil_made.self` / `.partner` / `.opponent` | `hand_scored`, for each Nil that was made | 0.9 |
| `spades.set.us` / `.them` | `hand_scored`, for a team whose contract was set | 0.8 |
| `spades.bags.us` / `.them` | `bag_penalty` | 0.7 |
| `spades.trumped.self` / `.partner` | `trick_won` with a spade on a non-spade lead | 0.3 |

The shared triggers keep their weights and mean, in Spades: `game.won.self` = the speaker's team won,
`game.won.human` = the player's team beat the speaker's; `hand.good.self` / `hand.bad.self` = the
speaker's team scored more / less this hand, and `hand.good.human` / `hand.bad.human` the same for the
player's team, from an opponent's side.

### Gin Rummy and Rummy 500 triggers [Confirmed] (implemented, D-080)
Both are 2-player games: the computer opponent is the only speaker, and the perspectives are
**`self`** (the computer) and **`human`** (the player).

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `gin.gin.self` / `.human` | `gin` | 1.0 |
| `gin.knock.self` / `.human` | `knocked` | 0.6 |
| `gin.undercut.self` / `.human` | `undercut`: `self` = the computer undercut the player's knock | 0.9 |
| `gin.dead_hand` | `hand_dead` | 0.5 |
| `gin.took_discard.human` | The player drew the computer's discard (not the opening upcard) | 0.3 |
| `rummy.went_out.self` / `.human` | `went_out` | 0.8 |
| `rummy.caught.self` / `.human` | `hand_scored`, for a player left holding 30 points or more | 0.8 |
| `rummy.took_pile.self` / `.human` | `took_discard` of 3 or more cards | 0.5 |
| `rummy.layoff.human` | The player laid off on one of the computer's melds | 0.4 |
| `rummy.big_meld.self` / `.human` | `melded` with 4 or more cards, or worth 30 points or more | 0.4 |

The shared triggers keep their weights: `game.won.self` / `.human` by the winner; `hand.good.self`
and `hand.bad.human` when the computer won the hand (Gin) or scored more (Rummy 500), and
`hand.good.human` and `hand.bad.self` the other way round. A dead Gin hand or an even Rummy 500 hand
uses neither.

### Poker triggers [Proposed] (implemented, D-093)
Perspectives as in Hearts: `self`, `human` (the player did it), `other` (another regular did it).
Only regulars sitting at the table speak, including one who just sat down.

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `poker.won_pot.self` / `.human` / `.other` | `pot_won` for the main pot (its first winner) | 0.4 |
| `poker.big_pot.self` / `.human` | That pot, with all pots this hand totaling at least 5 big bets (D-096) | 1.0 |
| `poker.bluff.self` | The speaker won without a showdown, and its last bet was a bluff (spec 19 §5.1) | 0.8 |
| `poker.stood_pat.self` / `.human` | `drew` with 0 cards | 0.6 |
| `poker.raise.self` / `.human` | `bet_action` raise | 0.3 |
| `poker.fold.self` | `bet_action` fold | 0.2 |
| `poker.bad_beat.self` / `.human` | Lost a showdown holding three of a kind or better | 0.9 |
| `poker.big_hand.self` / `.human` | Won the main pot at a showdown with a full house or better | 0.8 |
| `poker.busted.self` / `.human` | `busted` | 1.0 |
| `poker.sit_down.self` | A regular takes an empty seat (`sat`) | 0.8 |

Every character has 2 lines per poker trigger (3 for `poker.won_pot.self`): 222 lines, voiced like the
others. At the start of a session the shared `game.start` lines are used.

### Solitaire triggers [Proposed] (implemented, D-106)
In solitaire one character watches from dialogue seat 1 (spec 20 §10); nobody else is at the table,
so there are no perspectives. One move speaks at most one trigger (won, else almost, else milestone).

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `solitaire.start` | After the deal | 0.8 |
| `solitaire.milestone` | A `milestone` event (a suit finished, a Spider run, a Pyramid row, a Golf column) | 0.5 |
| `solitaire.almost` | The move that first takes progress to 75% or more (once a game) | 0.8 |
| `solitaire.undo` | The player undoes a move | 0.3 |
| `solitaire.hint` | The player asks for a hint and one is shown | 0.3 |
| `solitaire.stuck` | The No more moves dialog opens | 1.0 |
| `solitaire.won` | The game is won | 1.0 |
| `solitaire.gave_up` | The player gives up | 1.0 |

Every character has 3 lines for `start`, `milestone`, and `won`, and 2 for the others: 114 lines,
voiced like the others. The shared `idle.human` lines play after 45 s without a move, then every 90 s.

### Kings Corners triggers [Confirmed] (implemented, D-116)
Perspectives as in Hearts: `self`, `human` (the player did it), `other` (another computer player did
it). Every computer player at the table is offered each trigger (spec 21 §9).

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `kings.corner.self` / `.human` | `played` a King into a corner | 0.3 |
| `kings.big_turn.self` / `.human` | `turn_ended` after 4 or more cards played from the hand (not when the hand just ended) | 0.5 |
| `kings.last_card.self` / `.human` | `played` leaving 1 card in the hand | 0.6 |
| `kings.went_out.self` / `.human` / `.other` | `went_out` | 0.9 |
| `kings.stuck_king.self` / `.human` | `hand_scored`, for a player left holding a King (10 points each) | 0.7 |
| `kings.blocked` | `hand_blocked` | 0.6 |

The shared triggers keep their weights: `game.won.*` by the first winner; `hand.good.*` for the
player who went out; `hand.bad.*` for the one player with the most points this hand (none on a tie).
Every character has 2 lines per trigger: 144 lines, voiced like the others.

### Blackjack triggers [Confirmed] (implemented, D-124)
Perspectives: `self`, or `human` (the player did it); the dealer's moments have none and are offered to
every regular at the table. Running out of chips and sitting down use `poker.busted.*` and
`poker.sit_down.self`, whose lines are about chips, not poker (spec 23 §7).

| Trigger | Fires when | Weight |
|---------|-----------|--------|
| `blackjack.natural.self` / `.human` | `settled` with outcome blackjack | 0.8 |
| `blackjack.bust.self` / `.human` | `busted` | 0.5 |
| `blackjack.double_won.self` / `.human` | `settled`: a doubled hand won | 0.6 |
| `blackjack.brave_hit.self` / `.human` | `move`: a hit from a hard or soft total of 15 or more that lands on 19 to 21 | 0.6 |
| `blackjack.split.self` | `split` | 0.3 |
| `blackjack.insurance.self` | `insurance` taken | 0.4 |
| `blackjack.dealer_bust` | `dealer_done` with a bust | 0.5 |
| `blackjack.dealer_blackjack` | `dealer_done` with a Blackjack | 0.8 |

Every character has 2 lines per blackjack trigger: 144 lines, voiced like the others.

### Who speaks [Confirmed] (implemented, D-036)
1. When a logic event happens, collect every computer character with lines for the matching
   trigger. A character with a `self` trigger is preferred over the others.
2. Candidates are grouped by weight and the groups are tried from highest to lowest. Within a group,
   each candidate rolls and speaks if `random < chattiness × weight`. If several succeed, one is chosen
   at random, preferring those with a `.self` trigger. If none succeed, the next lower group is tried.
3. **Only one character speaks at a time.** After a bubble closes there is a **6 s table cooldown**
   before the next comment. Triggers with weight 1.0 skip the cooldown, but still wait for the
   current bubble to finish.
4. The chosen line is picked at random from that trigger's lines, avoiding the speaker's last 3 lines.
5. **Bubble duration** = max(2.5 s, clip length + 0.6 s). With voices off it is
   2.5 s + 50 ms per character of text, at most 7 s. Tapping a bubble closes it early.
6. Comments never pause or slow down the game logic. The presentation shows them alongside play.

### Faces [Proposed] (implemented, D-112)
Portraits (spec 07 §Character portraits) change face as the game goes, so the characters seem alive
even when they don't speak. A table shows one face at a time per computer player, by priority:
1. **A reaction.** Whenever a game moment offers triggers (above), every computer player it is offered
   to shows the face for their strongest trigger (highest weight; the first listed on a tie), for
   **2.6 s**, whether or not anyone speaks. The speaker keeps the face for their line until the bubble
   closes. A newer reaction replaces an older one. Nobody reacts while the game is paused.
2. **Thinking**, during that player's turn, from **0.3 s** after it starts (so quick turns don't flicker).
3. **Neutral**, blinking (the `blink` frame for **0.15 s**) every **2.5–6.5 s** at random.

Which face goes with which trigger is content: `spec/content/expressions.json` gives a face for every
trigger, plus exceptions for a character whose personality differs (Reggie, a sore loser, is annoyed
rather than sad when the player wins; Dot is happy for them). A test checks that every trigger has a
face. In brief:
- **happy:** the speaker's own good fortune (won the game, the pot, a Nil made, the moon shot), and the
  start of a game;
- **annoyed:** their bad luck at someone else's hands (took the Queen, the player went out, lost the pot);
- **smug:** someone else's misfortune, or their own clever play (a bluff, standing pat, a knock);
- **surprised:** a big play by someone else (the player shot the moon, went Gin, won a big pot);
- **sad:** their own loss (a failed Nil, busted, the moon blocked, the player won the game);
- **thinking:** the player taking their time, raising, or taking a hint.

## Character data
- **Canonical location:** `spec/content/characters/` (D-031). There is one `<id>.json` per character,
  plus `roster.json`, which lists the ids in display order. Runtimes load these files directly;
  they are not copied elsewhere.
- **Schema** (`schemaVersion: 1`):

| Field | Type | Meaning |
|-------|------|---------|
| `id` | string | Stable lowercase id; used in line ids, file names, and portrait paths |
| `name`, `nickname` | string | Display name, and the short name shown at the table |
| `kind` | string | `human` for now. Reserved for future non-human characters (animals, robots, and so on) |
| `gender` | string | `male` / `female` (and others later); used to choose voices |
| `ageRange` | string | For portrait art and voice selection |
| `tagline` | string | One line shown on the opponent picker |
| `bio` | string | A short paragraph shown in the character's details |
| `look` | string | Art brief for portraits (any theme) |
| `traits.tone` | string | Personality summary |
| `traits.chattiness`, `traits.risk` | 0–1 | See Personality above |
| `traits.skillAdjust` | −0.15…+0.15 | See Difficulty model above |
| `voice.description`, `voice.pitch`, `voice.pace` | string | Brief for choosing or tuning the text-to-speech voice |
| `voice.tts` | object, optional | The chosen synthetic voice (D-048): `engine` (`piper`), `model` (Piper voice name), optional `speaker` (multi-speaker models), `lengthScale` (pace, >1 slower), optional `noiseScale`. With no `tts`, the character has no voice clips |
| `lines` | object | trigger → array of `{ id, text }` |

## Roster (D-030)
The first six characters are all human: three men and three women, each with a comedic personality.
More characters, including non-human kinds, will be added later with input from the main player.

| Id | Name ("nickname") | Gender | Personality | Chattiness | Risk | Skill adj. |
|----|-------------------|--------|-------------|-----------|------|-----------|
| `gus` | Gus Pettigrew ("Grumbles") | M | Grumpy retired mail carrier, sure the deck is rigged, secret softie | 0.60 | 0.30 | +0.10 |
| `dot` | Dolores Finchley ("Dot") | F | Sweet knitting grandma, polite and utterly ruthless | 0.55 | 0.60 | +0.15 |
| `chad` | Chad Brightwater ("Coach") | M | Overconfident life coach, sports-announcer self-narration, loses often | 0.80 | 0.90 | −0.15 |
| `marguerite` | Prof. Marguerite Quill ("The Professor") | F | Absent-minded probability professor who loses her glasses (on her head) | 0.65 | 0.20 | +0.05 |
| `bernie` | Bernadette Kowalski ("Bernie") | F | Chatty diner waitress, calls everyone "hon", tells stories about cousin Darlene | 0.90 | 0.50 | −0.05 |
| `reginald` | Reginald Fairweather III ("Reggie") | M | Pompous self-declared near-aristocrat, monocle, very sore loser | 0.70 | 0.40 | 0.00 |

Full bios, art briefs, voice briefs, and every line are in each character's JSON file.

## Voices (D-047, D-048)
Chosen by the owner from auditions. All models qualify under D-047.

| Character | Piper voice | Speaker | Pace (lengthScale) | Data license / credit |
|-----------|-------------|---------|--------------------|-----------------------|
| Gus | en_US-john-medium | — | 1.15 | Public domain (LibriVox) |
| Dot | en_GB-cori-high | — | 1.10 | Public domain (LibriVox) |
| Chad | en_GB-vctk-medium | p345 | 0.85 | CC BY 4.0 (VCTK, CSTR, University of Edinburgh) |
| Marguerite | en_GB-alba-medium | — | 0.95 | CC BY 4.0 (University of Edinburgh) |
| Bernie | en_GB-vctk-medium | p225 | 0.90 | CC BY 4.0 (VCTK, CSTR, University of Edinburgh) |
| Reginald | en_GB-vctk-medium | p273 | 1.00 | CC BY 4.0 (VCTK, CSTR, University of Edinburgh) |

Chad needed a second audition round (10 more candidates, mostly North American VCTK speakers).
Rejected during auditions: hifi_tts_92 for Marguerite, because it was trained on the same reader as
Dot's cori voice, so the two would sound alike.
