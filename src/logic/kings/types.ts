import type { Card } from '../core/cards.js';

/**
 * Kings Corners (spec 21). 2 to 4 players: player 0 is always the human; the computer players are
 * 1, 2, … in clockwise play order (spec 10 §2). "Next player" = (player + 1) mod players.
 */
export type Player = number;

/** When a player draws from the stock (spec 21 §2, D-113): at the end of the turn, or at the start. */
export type DrawTiming = 'end' | 'start';

export interface KingsOptions {
  seed: number;
  /** 2–4. */
  players: number;
  /** Default 'end'. */
  draw?: DrawTiming;
  /** A card that can be played must be played before the turn ends (spec 21 §2). Default false. */
  mustPlay?: boolean;
  /**
   * Draw at end of turn only: a player must draw to end the turn even after playing a card (spec 21 §3,
   * D-138). Default false: a player who played a card from the hand may end the turn without drawing.
   */
  mustDraw?: boolean;
  /** The game ends after the hand in which someone reaches this score; null = a single hand. Default 25. */
  targetScore?: number | null;
}

/**
 * The eight piles, by index: the four foundations N, E, S, W (0–3), dealt at the start, and the
 * four corners NE, SE, SW, NW (4–7), which only a King can start. Each pile lists its cards from
 * the bottom up; the top card is last.
 */
export type PileIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const FOUNDATIONS: readonly PileIndex[] = [0, 1, 2, 3];
export const CORNERS: readonly PileIndex[] = [4, 5, 6, 7];
export const PILE_NAMES: readonly string[] = ['N', 'E', 'S', 'W', 'NE', 'SE', 'SW', 'NW'];

export type KingsPhase = 'deal' | 'play' | 'hand_over' | 'game_over';

export interface KingsHandResult {
  /** `out`: a player played their last card. `blocked`: the stock is empty and nobody could play (spec 21 §3). */
  endedBy: 'out' | 'blocked';
  /** The player who went out, or null when blocked. */
  outPlayer: Player | null;
  /** The cards left in each hand. */
  cardsLeft: Card[][];
  /** Penalty points this hand, by player: 10 per King left, 1 per other card. */
  points: number[];
}

export interface KingsGameResult {
  /** Everyone with the lowest final score (usually one player). */
  winners: Player[];
  /** Finishing place by player (standard competition ranking, lower score is better). */
  places: number[];
}

/** Plain data: safe to serialize. The top of the stock is the last element. */
export interface KingsState {
  players: number;
  draw: DrawTiming;
  mustPlay: boolean;
  mustDraw: boolean;
  targetScore: number | null;
  phase: KingsPhase;
  handNumber: number;
  dealer: Player;
  turn: Player;
  /** Counts turns from the start of the game (a new turn starts whenever play passes on). */
  turnNumber: number;
  hands: Card[][];
  stock: Card[];
  piles: Card[][];
  /** Start-of-turn draw: the current player has drawn this turn. */
  drewThisTurn: boolean;
  /** Cards the current player has played from their hand this turn. */
  playedThisTurn: number;
  /** Turns in a row that ended with no card played and no card drawn (spec 21 §3: a blocked hand). */
  passes: number;
  scores: number[];
  handsWon: number[];
  lastHand: KingsHandResult | null;
  result: KingsGameResult | null;
  rngState: number;
}

export type KingsAction =
  | { type: 'deal' }
  /** Draw the top card of the stock (end-of-turn timing: this ends the turn). */
  | { type: 'draw'; player: Player }
  /** Play a card from the hand onto a pile, or into an empty space. */
  | { type: 'play'; player: Player; card: Card; pile: PileIndex }
  /** Move a whole pile onto another pile, or a pile with a King at the bottom into an empty corner. */
  | { type: 'move'; player: Player; from: PileIndex; to: PileIndex }
  /**
   * End the turn without drawing: the stock is empty, the card was drawn at the start, or (draw at end
   * of turn without mustDraw) a card from the hand was played this turn.
   */
  | { type: 'end_turn'; player: Player }
  | { type: 'continue' };

interface EventBase {
  player: Player | null;
  cards: Card[];
  scores: number[];
}

export type KingsEvent =
  | (EventBase & { type: 'hand_started'; handNumber: number })
  | (EventBase & { type: 'cards_dealt' })
  | (EventBase & { type: 'drew' })
  /** `kind`: onto a pile (`build`), a King into a corner (`corner`), or into an empty foundation space (`space`). `left`: cards left in the hand. */
  | (EventBase & { type: 'played'; pile: PileIndex; kind: 'build' | 'corner' | 'space'; left: number })
  | (EventBase & { type: 'moved'; from: PileIndex; to: PileIndex })
  /** `played`: cards played from the hand this turn. */
  | (EventBase & { type: 'turn_ended'; played: number })
  | (EventBase & { type: 'went_out' })
  | (EventBase & { type: 'hand_blocked' })
  | (EventBase & { type: 'hand_scored'; result: KingsHandResult })
  | (EventBase & { type: 'game_won'; result: KingsGameResult });

export interface KingsStep {
  state: KingsState;
  events: KingsEvent[];
}

export class KingsRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KingsRuleError';
  }
}
