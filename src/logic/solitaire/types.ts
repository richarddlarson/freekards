/**
 * Solitaire games (spec 20): Klondike, FreeCell, Spider, Pyramid, and Golf. One player, no computer
 * opponents. Every game is the same kind of state machine (spec 10 §4): piles of cards, moves
 * between them, and events for the presentation.
 */

export type SolitaireGame = 'klondike' | 'freecell' | 'spider' | 'pyramid' | 'golf';
export const SOLITAIRE_GAMES: readonly SolitaireGame[] = ['klondike', 'freecell', 'spider', 'pyramid', 'golf'];

/** A game together with its option (Klondike draw, Spider suits). Statistics and KardCoins are per variant. */
export type SolitaireVariant = 'klondike-1' | 'klondike-3' | 'freecell' | 'spider-1' | 'spider-2' | 'spider-4' | 'pyramid' | 'golf';
export const SOLITAIRE_VARIANTS: readonly SolitaireVariant[] = [
  'klondike-1',
  'klondike-3',
  'freecell',
  'spider-1',
  'spider-2',
  'spider-4',
  'pyramid',
  'golf',
];

/**
 * A card on the table. Single-deck games use the plain card id (`QS`, spec 10 §1). Spider plays with
 * two decks' worth of cards, so each card is the id plus its copy number: `QS:0` … `QS:7` (spec 20 §1).
 */
export type CardKey = string;

/**
 * `stock`: face-down cards still to come. `waste`: cards turned up from the stock (Golf: the pile
 * cards are played onto). `foundation`: cards that are done (Pyramid: the pairs removed). `tableau`:
 * the columns. `cell`: a FreeCell free cell (one card). `pyramid`: one place in the pyramid (one card).
 */
export type PileKind = 'stock' | 'waste' | 'foundation' | 'tableau' | 'cell' | 'pyramid';

export interface Pile {
  /** Stable id: `stock`, `waste`, `f0`…, `t0`…, `c0`…, `p0`…`p27` (spec 20 §1). */
  id: string;
  kind: PileKind;
  /** Bottom first; the last card is on top. */
  cards: CardKey[];
  /** How many cards at the bottom are face down (tableau columns). The stock is always face down. */
  down: number;
}

export interface SolitaireState {
  variant: SolitaireVariant;
  game: SolitaireGame;
  /** Klondike: cards turned per draw (1 or 3). Spider: number of suits (1, 2, or 4). Otherwise 1. */
  option: number;
  seed: number;
  /** Fixed order: the same ids in the same order for every deal of a variant. */
  piles: Pile[];
  /** Moves made (every accepted action; Undo returns to an earlier state, so it lowers this too). */
  moves: number;
  /** Times the waste has been turned back over into the stock. */
  redeals: number;
  won: boolean;
}

/**
 * `move`: the top `count` cards of `from` go onto `to`. `stock`: tap the stock (Klondike and Pyramid
 * draw, Golf turns one card onto the pile, Spider deals a row). `redeal`: turn the waste back over
 * (Klondike, Pyramid). `pair`: Pyramid removes two available cards adding up to 13 (`b` null for a King).
 */
export type SolitaireMove =
  | { kind: 'move'; from: string; count: number; to: string }
  | { kind: 'stock' }
  | { kind: 'redeal' }
  | { kind: 'pair'; a: string; b: string | null };

export type SolitaireEvent =
  | { type: 'moved'; from: string; to: string; cards: CardKey[] }
  | { type: 'drew'; cards: CardKey[] }
  | { type: 'redealt' }
  | { type: 'flipped'; pile: string; card: CardKey }
  | { type: 'to_foundation'; card: CardKey }
  /** Klondike, FreeCell: a King completed a suit. Spider: a run was completed. Pyramid: a row cleared. Golf: a column cleared. */
  | { type: 'milestone'; pile: string }
  | { type: 'run_completed'; pile: string; to: string; cards: CardKey[] }
  | { type: 'paired'; cards: CardKey[] }
  | { type: 'won' };

export type ApplyResult = { ok: true; state: SolitaireState; events: SolitaireEvent[] } | { ok: false; error: string };
