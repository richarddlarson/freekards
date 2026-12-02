/**
 * Blackjack computer players (spec 23 §5). Engine-neutral. A regular sees what any player at the
 * table sees: their own cards and the dealer's up card. Skill decides how often they play basic
 * strategy; when they don't, they play a hunch, bold or careful by their risk trait. Risk also sets
 * how much they bet. Each player has its own seeded generator.
 */
import { Rng } from '../core/rng.js';
import type { AiProfile } from '../core/skill.js';
import { activeHand, dealerUpCard, insuranceOffer, legalMoves, maxBetFor, type BjMove, type BjState } from './engine.js';
import { cardPoints, handValue } from './rules.js';
import { basicStrategy } from './strategy.js';

/** Tuning (spec 23 §5). */
export const BLACKJACK_AI = {
  /** A usual bet is this many minimum bets: 1 + round(risk × unitsPerRisk). */
  unitsPerRisk: 3,
  /** Chance (× risk) of doubling the usual bet for a round, "feeling lucky". */
  luckyBet: 0.3,
  /** Chance (× (1 − skill)) of taking insurance, a bad bet. */
  insurance: 0.5,
};

export interface BlackjackAiPlayer {
  chooseBet(s: BjState, seat: number): number;
  wantsInsurance(s: BjState, seat: number): boolean;
  chooseMove(s: BjState, seat: number): BjMove;
}

/** A careful hunch: never risk busting from 12 up, double only 11, split only Aces and 8s. */
export function cautiousMove(s: BjState, legal: readonly BjMove[]): BjMove {
  const h = activeHand(s)!;
  const { total, soft } = handValue(h.cards);
  const pair = h.cards.length === 2 && cardPoints(h.cards[0]!) === cardPoints(h.cards[1]!);
  if (pair && legal.includes('split') && (h.cards[0]![0] === 'A' || cardPoints(h.cards[0]!) === 8)) return 'split';
  if (soft) return total >= 18 ? 'stand' : 'hit';
  if (total === 11 && legal.includes('double') && cardPoints(dealerUpCard(s)!) !== 1 && cardPoints(dealerUpCard(s)!) !== 10)
    return 'double';
  return total >= 12 ? 'stand' : 'hit';
}

/** A bold hunch: hit anything under 17, double 9 to 11 and soft hands against anything, split any pair but 5s. */
export function boldMove(s: BjState, legal: readonly BjMove[]): BjMove {
  const h = activeHand(s)!;
  const { total, soft } = handValue(h.cards);
  const pair = h.cards.length === 2 && cardPoints(h.cards[0]!) === cardPoints(h.cards[1]!);
  if (pair && legal.includes('split') && cardPoints(h.cards[0]!) !== 5) return 'split';
  if (legal.includes('double') && ((!soft && total >= 9 && total <= 11) || (soft && total >= 15 && total <= 18))) return 'double';
  if (soft) return total >= 19 ? 'stand' : 'hit';
  return total >= 17 ? 'stand' : 'hit';
}

export function createBlackjackAi(profile: AiProfile, seed: number): BlackjackAiPlayer {
  const rng = new Rng(seed);
  const { skill, risk } = profile;
  return {
    chooseBet(s, seat) {
      const st = s.stakes;
      let bet = st.minBet * (1 + Math.round(risk * BLACKJACK_AI.unitsPerRisk));
      if (rng.next() < risk * BLACKJACK_AI.luckyBet) bet *= 2;
      return Math.max(st.minBet, Math.min(bet, maxBetFor(s, seat)));
    },
    wantsInsurance(s, seat) {
      return insuranceOffer(s, seat) > 0 && rng.next() < (1 - skill) * BLACKJACK_AI.insurance;
    },
    chooseMove(s, seat) {
      const legal = legalMoves(s, seat);
      if (legal.length === 0) throw new Error("not this player's turn");
      const h = activeHand(s)!;
      const move =
        rng.next() < skill
          ? basicStrategy(h.cards, dealerUpCard(s)!, s.rules, legal)
          : rng.next() < risk
            ? boldMove(s, legal)
            : cautiousMove(s, legal);
      return legal.includes(move) ? move : handValue(h.cards).total >= 17 ? 'stand' : 'hit';
    },
  };
}
