import { describe, expect, it } from 'vitest';
import type { Card } from '../../../src/logic/core/cards.js';
import {
  actingSeat,
  applyBlackjackAction,
  basicStrategy,
  BLACKJACK_STAKES,
  blackjackProfit,
  createBlackjackGame,
  DEFAULT_BLACKJACK_RULES,
  handLabel,
  handValue,
  legalMoves,
  type BjAction,
  type BjEvent,
  type BjState,
  type BlackjackRules,
} from '../../../src/logic/blackjack/index.js';
import { blackjackCandidates } from '../../../src/logic/dialogue/blackjack-triggers.js';

const cards = (s: string) => s.split(' ') as Card[];
const STAKES = BLACKJACK_STAKES.low;

/**
 * A one- or two-seat game whose shoe deals `deal` first (in dealing order: each seat, the dealer's
 * up card, each seat, the hole card, then hits). Filler cards below keep the cut card away.
 */
function rigged(deal: string, opts: { seats?: number; rules?: Partial<BlackjackRules>; chips?: number } = {}): BjState {
  const seats = opts.seats ?? 1;
  const s = createBlackjackGame({
    seed: 1,
    rules: { ...DEFAULT_BLACKJACK_RULES, decks: 1, ...opts.rules },
    stakes: STAKES,
    chips: Array(seats).fill(opts.chips ?? 100),
    order: [...Array(seats).keys()],
  });
  const filler = cards('2C 3C 4C 5C 6C 7C 8C 9C 2D 3D 4D 5D 6D 7D 8D 9D 2H 3H 4H 5H');
  return { ...s, shoe: [...filler, ...cards(deal).reverse()] };
}

function run(s: BjState, actions: BjAction[]): { state: BjState; events: BjEvent[] } {
  const events: BjEvent[] = [];
  for (const a of actions) {
    const r = applyBlackjackAction(s, a);
    s = r.state;
    events.push(...r.events);
  }
  return { state: s, events };
}

describe('hand values (spec 23 §1)', () => {
  it('counts Aces as 11 when that helps', () => {
    expect(handValue(cards('AS 6H'))).toEqual({ total: 17, soft: true });
    expect(handValue(cards('AS 6H TD'))).toEqual({ total: 17, soft: false });
    expect(handValue(cards('AS AH 9D'))).toEqual({ total: 21, soft: true });
    expect(handValue(cards('KS QH 5D'))).toEqual({ total: 25, soft: false });
    expect(handLabel(cards('AS 6H'), false)).toBe('Soft 17');
    expect(handLabel(cards('AS KH'), true)).toBe('Blackjack');
    expect(handLabel(cards('KS QH 5D'), false)).toBe('Bust');
  });

  it('pays blackjack 3 to 2, rounded up', () => {
    expect(blackjackProfit(10)).toBe(15);
    expect(blackjackProfit(5)).toBe(8);
  });
});

describe('a round (spec 23 §1.1)', () => {
  it('takes the bet, deals two cards each, and pays a win even money', () => {
    const { state, events } = run(rigged('TH 9C 9S 7D'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }]);
    expect(state.chips[0]).toBe(90);
    expect(state.hands[0]![0]!.cards).toEqual(cards('TH 9S'));
    expect(state.dealer).toEqual(cards('9C 7D'));
    expect(events.filter((e) => e.type === 'card_dealt' && !e.faceUp)).toHaveLength(1);
    expect(actingSeat(state)).toBe(0);
    // Stand on 19; the dealer has 16 and draws the filler's top card, 5H, for 21.
    const end = run(state, [{ type: 'stand', seat: 0 }]);
    const r = end.state.lastRound!;
    expect(r.dealerTotal).toBe(16 + 5);
    expect(end.state.chips[0]).toBe(90);
    expect(r.net[0]).toBe(-10);
  });

  it('dealer stands on soft 17 unless the option says to hit it', () => {
    const stand = run(rigged('TH 6C 9S AD'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }, { type: 'stand', seat: 0 }]);
    expect(stand.state.dealer).toHaveLength(2);
    expect(stand.state.lastRound!.hands[0]!.outcome).toBe('win');
    const hit = run(rigged('TH 6C 9S AD', { rules: { dealerHitsSoft17: true } }), [
      { type: 'bet', seat: 0, amount: 10 },
      { type: 'deal' },
      { type: 'stand', seat: 0 },
    ]);
    // Soft 17 + 5H = 12, + 4H = 16, + 3H = 19.
    expect(hit.state.dealer).toHaveLength(5);
    expect(hit.state.lastRound!.hands[0]!.outcome).toBe('push');
  });

  it('pays a natural 3 to 2 and pushes it against a dealer natural', () => {
    const win = run(rigged('AH 9C KS 7D'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }]);
    expect(win.state.phase).toBe('betting');
    expect(win.state.lastRound!.hands[0]).toMatchObject({ outcome: 'blackjack', paid: 25 });
    expect(win.state.chips[0]).toBe(115);
    const push = run(rigged('AH KC KS AD'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }]);
    // The dealer shows a King and peeks: blackjack, so the round ends at once.
    expect(push.events.some((e) => e.type === 'dealer_peeked' && e.blackjack)).toBe(true);
    expect(push.state.lastRound!.hands[0]!.outcome).toBe('push');
    expect(push.state.chips[0]).toBe(100);
  });

  it('insurance pays 2 to 1 when the dealer has blackjack, and is lost otherwise', () => {
    const won = run(rigged('TH AC 9S KD'), [
      { type: 'bet', seat: 0, amount: 10 },
      { type: 'deal' },
      { type: 'insurance', seat: 0, take: true },
    ]);
    expect(won.state.lastRound!.net[0]).toBe(0); // lose 10, insurance 5 wins 10
    const lost = run(rigged('TH AC 9S 7D'), [
      { type: 'bet', seat: 0, amount: 10 },
      { type: 'deal' },
      { type: 'insurance', seat: 0, take: true },
    ]);
    expect(lost.state.chips[0]).toBe(85);
    expect(lost.events.some((e) => e.type === 'insurance_settled' && !e.won)).toBe(true);
  });

  it('doubling takes one card at twice the bet', () => {
    const r = run(rigged('6H 6C 5S TD 9C KD'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }, { type: 'double', seat: 0 }]);
    const h = r.state.hands[0]![0]!;
    expect(h.cards).toHaveLength(3);
    expect(h.bet).toBe(20);
    // 20 against the dealer's 16, who draws a King and busts.
    expect(r.state.lastRound!.hands[0]).toMatchObject({ outcome: 'win', paid: 40, doubled: true });
    expect(r.state.chips[0]).toBe(120);
  });

  it('splits a pair into two hands, each dealt its second card in turn', () => {
    const s0 = run(rigged('8H 6C 8S TD 3C 2D'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }]).state;
    expect(legalMoves(s0, 0)).toContain('split');
    const s1 = run(s0, [{ type: 'split', seat: 0 }]).state;
    expect(s1.hands[0]!.map((h) => h.cards)).toEqual([cards('8H 3C'), cards('8S')]);
    expect(s1.chips[0]).toBe(80);
    const s2 = run(s1, [{ type: 'stand', seat: 0 }]).state;
    expect(s2.hands[0]![1]!.cards).toEqual(cards('8S 2D'));
    expect(s2.turn).toEqual({ seat: 0, hand: 1 });
  });

  it('split Aces get one card each, and a split 21 is not a blackjack', () => {
    const r = run(rigged('AH 6C AS TD KC 9D KH'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }, { type: 'split', seat: 0 }]);
    expect(r.state.hands[0]!.map((h) => h.cards.length)).toEqual([2, 2]);
    const first = r.state.lastRound!.hands[0]!;
    expect(first.outcome).toBe('win');
    expect(first.paid).toBe(20);
  });

  it('surrender gives back half the bet, only when the option is on', () => {
    const off = run(rigged('TH TC 6S 7D'), [{ type: 'bet', seat: 0, amount: 10 }, { type: 'deal' }]).state;
    expect(legalMoves(off, 0)).not.toContain('surrender');
    const on = run(rigged('TH TC 6S 7D', { rules: { surrender: true } }), [
      { type: 'bet', seat: 0, amount: 10 },
      { type: 'deal' },
      { type: 'surrender', seat: 0 },
    ]);
    expect(on.state.chips[0]).toBe(95);
    expect(on.state.lastRound!.hands[0]!.outcome).toBe('surrender');
  });

  it('bets must be within the table limits and the chips', () => {
    const s = rigged('TH 9C 9S 7D', { chips: 30 });
    expect(() => applyBlackjackAction(s, { type: 'bet', seat: 0, amount: 4 })).toThrow();
    expect(() => applyBlackjackAction(s, { type: 'bet', seat: 0, amount: 35 })).toThrow();
    expect(() => applyBlackjackAction(s, { type: 'deal' })).toThrow();
    const placed = applyBlackjackAction(s, { type: 'bet', seat: 0, amount: 30 }).state;
    expect(placed.chips[0]).toBe(0);
    // Changing the bet gives the old one back first.
    expect(applyBlackjackAction(placed, { type: 'bet', seat: 0, amount: 5 }).state.chips[0]).toBe(25);
  });

  it('seats play in table order, and a bust loses at once', () => {
    const r = run(rigged('TH 5D 9C TS 6D 8H KC', { seats: 2 }), [
      { type: 'bet', seat: 0, amount: 10 },
      { type: 'bet', seat: 1, amount: 5 },
      { type: 'deal' },
    ]);
    expect(r.state.turn).toEqual({ seat: 0, hand: 0 });
    const hit = run(r.state, [{ type: 'hit', seat: 0 }]);
    expect(hit.events.some((e) => e.type === 'busted' && e.seat === 0)).toBe(true);
    expect(hit.state.turn).toEqual({ seat: 1, hand: 0 });
  });
});

describe('basic strategy (spec 23 §3)', () => {
  const all = ['hit', 'stand', 'double', 'split'] as const;
  const bs = (hand: string, up: string, rules: Partial<BlackjackRules> = {}, legal: readonly string[] = all) =>
    basicStrategy(cards(hand), up as Card, { ...DEFAULT_BLACKJACK_RULES, ...rules }, legal as never);
  it('matches the standard chart', () => {
    expect(bs('TH 6S', '7C')).toBe('hit');
    expect(bs('TH 6S', '6C')).toBe('stand');
    expect(bs('TH 2S', '3C')).toBe('hit');
    expect(bs('TH 2S', '4C')).toBe('stand');
    expect(bs('6H 5S', 'TC')).toBe('double');
    expect(bs('6H 5S', 'AC')).toBe('hit');
    expect(bs('6H 5S', 'AC', { dealerHitsSoft17: true })).toBe('double');
    expect(bs('AH 7S', '9C')).toBe('hit');
    expect(bs('AH 7S', '7C')).toBe('stand');
    expect(bs('AH 7S', '5C')).toBe('double');
    expect(bs('AH 7S', '5C', {}, ['hit', 'stand'])).toBe('stand');
    expect(bs('8H 8S', 'TC')).toBe('split');
    expect(bs('TH TS', '6C')).toBe('stand');
    expect(bs('9H 9S', '7C')).toBe('stand');
    expect(bs('5H 5S', '6C')).toBe('double');
    expect(bs('TH 6S', 'TC', { surrender: true }, [...all, 'surrender'])).toBe('surrender');
  });
});

describe('blackjack dialogue (spec 08 §Blackjack triggers)', () => {
  it('offers the natural trigger to the player who got one', () => {
    const r = run(rigged('AH 9C 5S KD 7D 4H', { seats: 2 }), [
      { type: 'bet', seat: 0, amount: 10 },
      { type: 'bet', seat: 1, amount: 5 },
      { type: 'deal' },
      { type: 'stand', seat: 1 },
    ]);
    const c = blackjackCandidates(r.events, { computerSeats: [1] });
    expect(c.some((x) => x.trigger === 'blackjack.natural.human' && x.seat === 1)).toBe(true);
  });
});
