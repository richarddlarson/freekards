/**
 * Blackjack rules, stakes, and hand values (spec 23 §1–§2). Engine-neutral and pure.
 */
import type { Card } from '../core/cards.js';

/** The rule options on the setup screen (spec 23 §1.2, D-120). */
export interface BlackjackRules {
  /** Decks in the shoe. */
  decks: 1 | 2 | 6;
  /** The dealer hits soft 17 (otherwise stands on all 17s). */
  dealerHitsSoft17: boolean;
  /** Late surrender: give up half the bet on the first two cards, after the dealer checks for blackjack. */
  surrender: boolean;
}

export const DEFAULT_BLACKJACK_RULES: BlackjackRules = { decks: 6, dealerHitsSoft17: false, surrender: false };
export const DECK_CHOICES: readonly (1 | 2 | 6)[] = [1, 2, 6];

/** A player may split into at most this many hands. */
export const MAX_HANDS = 4;
/** The shoe is reshuffled before a round when fewer than this share of it is left (the cut card). */
export const CUT_SHARE = 0.25;
/** …or fewer than this many cards for each hand to be dealt (players and the dealer). */
export const CARDS_PER_SEAT = 6;

export type BlackjackStakesId = 'low' | 'medium' | 'high';

/** Table stakes (spec 23 §2). Chips are KardCoins. */
export interface BlackjackStakes {
  id: BlackjackStakesId;
  minBet: number;
  maxBet: number;
  /** Chips a player sits down with (or their whole balance, if less but at least the minimum). */
  buyIn: number;
  minBuyIn: number;
}

export const BLACKJACK_STAKES: Readonly<Record<BlackjackStakesId, BlackjackStakes>> = {
  low: { id: 'low', minBet: 5, maxBet: 50, buyIn: 100, minBuyIn: 25 },
  medium: { id: 'medium', minBet: 10, maxBet: 100, buyIn: 200, minBuyIn: 50 },
  high: { id: 'high', minBet: 25, maxBet: 250, buyIn: 500, minBuyIn: 125 },
};
export const BLACKJACK_STAKES_IDS: readonly BlackjackStakesId[] = ['low', 'medium', 'high'];

/** The chips the player bets with, smallest first (spec 23 §4.3). */
export const BET_CHIPS: readonly number[] = [1, 5, 25, 100, 500];

/** A card's blackjack value: 2–9 as marked, tens and faces 10, an Ace 1 (counted as 11 by handValue when it helps). */
export function cardPoints(card: Card): number {
  const r = card[0]!;
  if (r === 'A') return 1;
  if (r === 'T' || r === 'J' || r === 'Q' || r === 'K') return 10;
  return Number(r);
}

export interface HandValue {
  total: number;
  /** An Ace is counted as 11. */
  soft: boolean;
}

/** The best total: one Ace counts 11 if that doesn't go over 21. */
export function handValue(cards: readonly Card[]): HandValue {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    total += cardPoints(c);
    if (c[0] === 'A') aces++;
  }
  if (aces > 0 && total + 10 <= 21) return { total: total + 10, soft: true };
  return { total, soft: false };
}

/** Two cards making 21. (A split hand's 21 is not a blackjack; the engine checks that.) */
export function isNatural(cards: readonly Card[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21;
}

/** "Soft 17", "20", "Bust", or "Blackjack". */
export function handLabel(cards: readonly Card[], natural: boolean): string {
  if (natural) return 'Blackjack';
  const v = handValue(cards);
  if (v.total > 21) return 'Bust';
  return v.soft && v.total < 21 ? `Soft ${v.total}` : String(v.total);
}

/** The profit on a winning blackjack: 3 to 2, rounded up to a whole KardCoin. */
export function blackjackProfit(bet: number): number {
  return Math.ceil((bet * 3) / 2);
}

/** What a surrender gives back: half the bet, rounded up. */
export function surrenderRefund(bet: number): number {
  return Math.ceil(bet / 2);
}

/** The insurance bet: half the bet, rounded down (it pays 2 to 1). */
export function insuranceCost(bet: number): number {
  return Math.floor(bet / 2);
}
