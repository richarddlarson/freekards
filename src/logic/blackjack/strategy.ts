/**
 * Basic strategy (spec 23 §3): the best move for a hand given only the dealer's up card, for the
 * table's rules (decks, soft 17, surrender; doubling after a split is always allowed). Used by the
 * Hint button and by the computer players when they play well. Engine-neutral and pure.
 */
import type { Card } from '../core/cards.js';
import { cardPoints, handValue, type BlackjackRules } from './rules.js';
import type { BjMove } from './engine.js';

/** The dealer's up card as 2–11 (an Ace is 11). */
function upValue(up: Card): number {
  const v = cardPoints(up);
  return v === 1 ? 11 : v;
}

const between = (d: number, lo: number, hi: number) => d >= lo && d <= hi;

/**
 * What basic strategy says. `legal` is what the table allows now (double needs two cards and the
 * chips, split a pair and the chips, surrender the option and the first two cards). If the best move
 * isn't allowed, the next best is returned (a double becomes a hit, or a stand on soft 18 and up).
 */
export function basicStrategy(cards: readonly Card[], up: Card, rules: BlackjackRules, legal: readonly BjMove[]): BjMove {
  const d = upValue(up);
  const { total, soft } = handValue(cards);
  const can = (m: BjMove) => legal.includes(m);
  const h17 = rules.dealerHitsSoft17;
  const fewDecks = rules.decks <= 2;

  // 1. Surrender (late): hard 16 against 9, 10, Ace; hard 15 against 10 (with H17, also 15 and 17 against an Ace).
  if (can('surrender') && !soft && cards.length === 2 && !(cardPoints(cards[0]!) === 8 && cardPoints(cards[1]!) === 8)) {
    if (total === 16 && d >= 9) return 'surrender';
    if (total === 15 && (d === 10 || (h17 && d === 11))) return 'surrender';
    if (total === 17 && h17 && d === 11) return 'surrender';
  }

  // 2. Pairs (double after split allowed).
  if (can('split') && cards.length === 2 && cardPoints(cards[0]!) === cardPoints(cards[1]!)) {
    const p = cardPoints(cards[0]!);
    const split =
      p === 1 ||
      p === 8 ||
      (p === 9 && (between(d, 2, 6) || d === 8 || d === 9)) ||
      (p === 7 && between(d, 2, 7)) ||
      (p === 6 && between(d, 2, 6)) ||
      (p === 4 && between(d, 5, 6)) ||
      ((p === 2 || p === 3) && between(d, 2, 7));
    if (split) return 'split';
  }

  const double = (yes: boolean, otherwise: BjMove): BjMove => (yes && can('double') ? 'double' : otherwise);

  // 3. Soft totals.
  if (soft) {
    if (total >= 20) return 'stand';
    if (total === 19) return double(h17 && d === 6, 'stand');
    if (total === 18) {
      if (between(d, 2, 6)) return double(d >= 3 || h17, 'stand');
      return d <= 8 ? 'stand' : 'hit';
    }
    if (total === 17) return double(between(d, 3, 6), 'hit');
    if (total === 15 || total === 16) return double(between(d, 4, 6), 'hit');
    if (total >= 13) return double(between(d, 5, 6), 'hit');
    return 'hit'; // two Aces that can't be split
  }

  // 4. Hard totals.
  if (total >= 17) return 'stand';
  if (total >= 13) return d <= 6 ? 'stand' : 'hit';
  if (total === 12) return between(d, 4, 6) ? 'stand' : 'hit';
  if (total === 11) return double(d <= 10 || h17 || fewDecks, 'hit');
  if (total === 10) return double(d <= 9, 'hit');
  if (total === 9) return double(fewDecks ? between(d, 2, 6) : between(d, 3, 6), 'hit');
  return 'hit';
}

/** How the Hint and the move buttons name a move. */
export const MOVE_NAMES: Readonly<Record<BjMove, string>> = {
  hit: 'Hit',
  stand: 'Stand',
  double: 'Double',
  split: 'Split',
  surrender: 'Surrender',
};
