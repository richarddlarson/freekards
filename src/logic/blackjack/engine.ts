/**
 * Blackjack (spec 23 §1): the player and up to four regulars each play their own hands against the
 * house dealer. A pure state machine (spec 10 §4): `applyBlackjackAction(state, action)` returns a
 * new state and the events, and never changes its input. Chips are won from and lost to the house,
 * so unlike poker the table's total changes; every chip moved is reported in the events.
 */
import { newDeck, type Card } from '../core/cards.js';
import { Rng } from '../core/rng.js';
import {
  blackjackProfit,
  cardPoints,
  CARDS_PER_SEAT,
  CUT_SHARE,
  handValue,
  insuranceCost,
  isNatural,
  MAX_HANDS,
  surrenderRefund,
  type BlackjackRules,
  type BlackjackStakes,
} from './rules.js';

export type BjPhase = 'betting' | 'insurance' | 'playing';

export type BjOutcome = 'blackjack' | 'win' | 'push' | 'lose' | 'bust' | 'surrender';

export interface BjHand {
  cards: Card[];
  bet: number;
  doubled: boolean;
  /** Made by splitting: its 21 is not a blackjack, and it can't be surrendered. */
  split: boolean;
  /** Takes no more cards: stood, busted, doubled, reached 21, a split Ace, a blackjack, or surrendered. */
  done: boolean;
  outcome: BjOutcome | null;
}

export type BjMove = 'hit' | 'stand' | 'double' | 'split' | 'surrender';

/** Seat −1 is the dealer in card events. */
export const DEALER = -1;

export interface BjRoundResult {
  /** Each seat's chips back minus chips put in this round (insurance included). 0 for seats not in it. */
  net: number[];
  /** Every hand's result, in play order. */
  hands: { seat: number; hand: number; outcome: BjOutcome; bet: number; paid: number; doubled: boolean }[];
  dealerTotal: number;
  dealerBust: boolean;
  dealerBlackjack: boolean;
}

export interface BjState {
  rules: BlackjackRules;
  stakes: BlackjackStakes;
  /** Chips in front of each seat (not counting bets on the table). */
  chips: number[];
  /** Someone is sitting in the seat. */
  present: boolean[];
  /** Seats in the order they play: the dealer's left first (spec 23 §4.2). */
  order: number[];
  phase: BjPhase;
  round: number;
  /** Bets placed for the next round (already taken from chips). */
  bets: number[];
  /** Each seat's hands this round (empty if not in it). */
  hands: BjHand[][];
  /** Insurance taken this round (0 = declined, null = not asked). */
  insurance: (number | null)[];
  insuranceTurn: number | null;
  turn: { seat: number; hand: number } | null;
  dealer: Card[];
  /** The dealer's second card is face up. */
  holeShown: boolean;
  /** Undealt cards; the top is the last element. */
  shoe: Card[];
  discards: Card[];
  /** Chips each seat put on the table this round, and got back (for the round's net). */
  paidIn: number[];
  paidOut: number[];
  rng: number;
  lastRound: BjRoundResult | null;
}

export type BjAction =
  | { type: 'bet'; seat: number; amount: number }
  | { type: 'deal' }
  | { type: 'insurance'; seat: number; take: boolean }
  | { type: BjMove; seat: number }
  | { type: 'sit'; seat: number; chips: number }
  | { type: 'leave'; seat: number };

export type BjEvent =
  | { type: 'bet_placed'; seat: number; amount: number; previous: number }
  | { type: 'round_started'; round: number }
  | { type: 'shuffled'; midRound: boolean }
  | { type: 'card_dealt'; seat: number; hand: number; card: Card; faceUp: boolean }
  | { type: 'insurance_offered' }
  | { type: 'insurance'; seat: number; amount: number }
  | { type: 'dealer_peeked'; blackjack: boolean }
  | { type: 'insurance_settled'; seat: number; amount: number; won: boolean; paid: number }
  | { type: 'turn'; seat: number; hand: number }
  | { type: 'move'; seat: number; hand: number; move: BjMove; before: number; total: number; soft: boolean }
  | { type: 'split'; seat: number; hand: number; newHand: number; amount: number }
  | { type: 'doubled'; seat: number; hand: number; amount: number }
  | { type: 'surrendered'; seat: number; hand: number; refund: number }
  | { type: 'busted'; seat: number; hand: number }
  | { type: 'hole_revealed'; card: Card }
  | { type: 'dealer_done'; total: number; bust: boolean; blackjack: boolean }
  | { type: 'settled'; seat: number; hand: number; outcome: BjOutcome; bet: number; paid: number; doubled: boolean }
  | { type: 'round_over'; result: BjRoundResult }
  | { type: 'sat'; seat: number; chips: number }
  | { type: 'left'; seat: number; chips: number };

export interface BjStep {
  state: BjState;
  events: BjEvent[];
}

export class BlackjackRuleError extends Error {}

export interface BlackjackOptions {
  seed: number;
  rules: BlackjackRules;
  stakes: BlackjackStakes;
  /** Chips for each seat, or null for an empty seat. Seat 0 is the player. */
  chips: (number | null)[];
  /** Seats in play order (every seat exactly once). */
  order: number[];
}

export function createBlackjackGame(o: BlackjackOptions): BjState {
  const n = o.chips.length;
  if ([...o.order].sort((a, b) => a - b).join() !== [...Array(n).keys()].join())
    throw new BlackjackRuleError('order must list every seat once');
  return {
    rules: o.rules,
    stakes: o.stakes,
    chips: o.chips.map((c) => c ?? 0),
    present: o.chips.map((c) => c !== null),
    order: [...o.order],
    phase: 'betting',
    round: 0,
    bets: Array(n).fill(0),
    hands: Array.from({ length: n }, () => []),
    insurance: Array(n).fill(null),
    insuranceTurn: null,
    turn: null,
    dealer: [],
    holeShown: false,
    shoe: [],
    discards: [],
    paidIn: Array(n).fill(0),
    paidOut: Array(n).fill(0),
    rng: o.seed >>> 0,
    lastRound: null,
  };
}

function clone(s: BjState): BjState {
  return {
    ...s,
    chips: [...s.chips],
    present: [...s.present],
    bets: [...s.bets],
    hands: s.hands.map((hs) => hs.map((h) => ({ ...h, cards: [...h.cards] }))),
    insurance: [...s.insurance],
    turn: s.turn ? { ...s.turn } : null,
    dealer: [...s.dealer],
    shoe: [...s.shoe],
    discards: [...s.discards],
    paidIn: [...s.paidIn],
    paidOut: [...s.paidOut],
  };
}

/** Whose decision it is (insurance or playing), or null. */
export function actingSeat(s: BjState): number | null {
  if (s.phase === 'insurance') return s.insuranceTurn;
  if (s.phase === 'playing') return s.turn?.seat ?? null;
  return null;
}

/** The hand being played, or null. */
export function activeHand(s: BjState): BjHand | null {
  return s.turn ? s.hands[s.turn.seat]![s.turn.hand]! : null;
}

/** The dealer's face-up card. */
export function dealerUpCard(s: BjState): Card | null {
  return s.dealer[0] ?? null;
}

/** A natural that pays 3 to 2: two cards making 21, not from a split. */
export function handIsBlackjack(h: BjHand): boolean {
  return !h.split && isNatural(h.cards);
}

/** Whether a seat could bet the minimum. */
export function canBet(s: BjState, seat: number): boolean {
  return s.present[seat]! && s.chips[seat]! + s.bets[seat]! >= s.stakes.minBet;
}

/** The largest bet the seat may place now. */
export function maxBetFor(s: BjState, seat: number): number {
  return Math.min(s.stakes.maxBet, s.chips[seat]! + s.bets[seat]!);
}

/** The moves open to the seat on its active hand. */
export function legalMoves(s: BjState, seat: number): BjMove[] {
  if (s.phase !== 'playing' || !s.turn || s.turn.seat !== seat) return [];
  const hands = s.hands[seat]!;
  const h = hands[s.turn.hand]!;
  const moves: BjMove[] = ['hit', 'stand'];
  const two = h.cards.length === 2;
  const chips = s.chips[seat]!;
  if (two && chips >= h.bet) moves.push('double');
  const pair = two && cardPoints(h.cards[0]!) === cardPoints(h.cards[1]!);
  const acesAgain = h.split && h.cards[0]![0] === 'A';
  if (pair && !acesAgain && hands.length < MAX_HANDS && chips >= h.bet) moves.push('split');
  if (s.rules.surrender && two && !h.split && hands.length === 1) moves.push('surrender');
  return moves;
}

/** Whether the seat can afford insurance this round. */
export function insuranceOffer(s: BjState, seat: number): number {
  const h = s.hands[seat]![0];
  if (!h) return 0;
  const cost = insuranceCost(h.bet);
  return cost >= 1 && s.chips[seat]! >= cost ? cost : 0;
}

export function applyBlackjackAction(state: BjState, action: BjAction): BjStep {
  const s = clone(state);
  const events: BjEvent[] = [];
  switch (action.type) {
    case 'sit': {
      if (s.phase !== 'betting') throw new BlackjackRuleError('players sit down between rounds');
      // Someone already sitting may top up only when they can't cover the minimum bet.
      if (s.present[action.seat] && canBet(s, action.seat)) throw new BlackjackRuleError('seat is taken');
      if (!(action.chips > 0)) throw new BlackjackRuleError('must bring chips');
      s.present[action.seat] = true;
      s.chips[action.seat] = s.chips[action.seat]! + Math.floor(action.chips);
      events.push({ type: 'sat', seat: action.seat, chips: Math.floor(action.chips) });
      break;
    }
    case 'leave': {
      if (s.phase !== 'betting') throw new BlackjackRuleError('players leave between rounds');
      if (!s.present[action.seat]) throw new BlackjackRuleError('seat is empty');
      const chips = s.chips[action.seat]! + s.bets[action.seat]!;
      events.push({ type: 'left', seat: action.seat, chips });
      s.present[action.seat] = false;
      s.chips[action.seat] = 0;
      s.bets[action.seat] = 0;
      break;
    }
    case 'bet': {
      const { seat } = action;
      if (s.phase !== 'betting') throw new BlackjackRuleError('bets are placed between rounds');
      if (!s.present[seat]) throw new BlackjackRuleError('seat is empty');
      const amount = action.amount;
      if (!Number.isInteger(amount) || amount < 0) throw new BlackjackRuleError('bets are whole KardCoins');
      if (amount > 0 && (amount < s.stakes.minBet || amount > maxBetFor(s, seat)))
        throw new BlackjackRuleError(`bet must be ${s.stakes.minBet} to ${maxBetFor(s, seat)}`);
      const previous = s.bets[seat]!;
      s.chips[seat] = s.chips[seat]! + previous - amount;
      s.bets[seat] = amount;
      events.push({ type: 'bet_placed', seat, amount, previous });
      break;
    }
    case 'deal':
      deal(s, events);
      break;
    case 'insurance': {
      if (s.phase !== 'insurance' || s.insuranceTurn !== action.seat) throw new BlackjackRuleError('not your turn to decide on insurance');
      const cost = action.take ? insuranceOffer(s, action.seat) : 0;
      if (action.take && cost === 0) throw new BlackjackRuleError("can't afford insurance");
      s.chips[action.seat]! -= cost;
      s.paidIn[action.seat]! += cost;
      s.insurance[action.seat] = cost;
      events.push({ type: 'insurance', seat: action.seat, amount: cost });
      s.insuranceTurn = nextInsuranceSeat(s, action.seat);
      if (s.insuranceTurn === null) peek(s, events);
      break;
    }
    default: {
      const { seat } = action;
      if (!legalMoves(s, seat).includes(action.type)) throw new BlackjackRuleError(`can't ${action.type} now`);
      play(s, seat, action.type, events);
    }
  }
  return { state: s, events };
}

function drawCard(s: BjState, events: BjEvent[]): Card {
  if (s.shoe.length === 0) {
    // The shoe ran out mid-round: shuffle the discards into a new shoe (spec 23 §1.1).
    const rng = new Rng(s.rng);
    s.shoe = rng.shuffle(s.discards);
    s.discards = [];
    s.rng = rng.state;
    events.push({ type: 'shuffled', midRound: true });
    if (s.shoe.length === 0) throw new BlackjackRuleError('no cards left');
  }
  return s.shoe.pop()!;
}

function dealTo(s: BjState, events: BjEvent[], seat: number, hand: number, faceUp = true): void {
  const card = drawCard(s, events);
  if (seat === DEALER) s.dealer.push(card);
  else s.hands[seat]![hand]!.cards.push(card);
  events.push({ type: 'card_dealt', seat, hand, card, faceUp });
}

function deal(s: BjState, events: BjEvent[]): void {
  if (s.phase !== 'betting') throw new BlackjackRuleError('a round is in progress');
  const playing = s.order.filter((x) => s.present[x] && s.bets[x]! > 0);
  if (playing.length === 0) throw new BlackjackRuleError('nobody has bet');
  // Last round's cards go to the discard tray.
  for (const hs of s.hands) for (const h of hs) s.discards.push(...h.cards);
  s.discards.push(...s.dealer);
  const n = s.chips.length;
  s.hands = Array.from({ length: n }, () => []);
  s.dealer = [];
  s.holeShown = false;
  s.insurance.fill(null);
  s.paidIn.fill(0);
  s.paidOut.fill(0);
  s.lastRound = null;
  s.round++;
  events.push({ type: 'round_started', round: s.round });
  const size = 52 * s.rules.decks;
  if (s.shoe.length < Math.max(Math.ceil(size * CUT_SHARE), CARDS_PER_SEAT * (playing.length + 1))) {
    const rng = new Rng(s.rng);
    let fresh: Card[] = [];
    for (let d = 0; d < s.rules.decks; d++) fresh = fresh.concat(newDeck());
    s.shoe = rng.shuffle(fresh);
    s.discards = [];
    s.rng = rng.state;
    events.push({ type: 'shuffled', midRound: false });
  }
  for (const seat of playing) {
    s.hands[seat] = [{ cards: [], bet: s.bets[seat]!, doubled: false, split: false, done: false, outcome: null }];
    s.paidIn[seat] = s.bets[seat]!;
    s.bets[seat] = 0;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (const seat of playing) dealTo(s, events, seat, 0);
    dealTo(s, events, DEALER, 0, pass === 0);
  }
  if (s.dealer[0]![0] === 'A') {
    s.phase = 'insurance';
    s.insuranceTurn = nextInsuranceSeat(s, null);
    events.push({ type: 'insurance_offered' });
    if (s.insuranceTurn === null) peek(s, events);
    return;
  }
  peek(s, events);
}

/** The next seat (after `after`, in play order) that can afford insurance. */
function nextInsuranceSeat(s: BjState, after: number | null): number | null {
  const start = after === null ? 0 : s.order.indexOf(after) + 1;
  for (let i = start; i < s.order.length; i++) {
    const seat = s.order[i]!;
    if (s.hands[seat]!.length > 0 && insuranceOffer(s, seat) > 0) return seat;
    if (s.hands[seat]!.length > 0) s.insurance[seat] = 0;
  }
  return null;
}

/** The dealer checks for blackjack under an Ace or a ten (spec 23 §1.1), then play starts. */
function peek(s: BjState, events: BjEvent[]): void {
  s.insuranceTurn = null;
  const up = s.dealer[0]!;
  const checks = up[0] === 'A' || cardPoints(up) === 10;
  const natural = isNatural(s.dealer);
  if (checks) events.push({ type: 'dealer_peeked', blackjack: natural });
  for (const seat of s.order) {
    const ins = s.insurance[seat];
    if (!ins) continue;
    const paid = natural ? ins * 3 : 0;
    s.chips[seat]! += paid;
    s.paidOut[seat]! += paid;
    events.push({ type: 'insurance_settled', seat, amount: ins, won: natural, paid });
  }
  if (natural) {
    s.holeShown = true;
    events.push({ type: 'hole_revealed', card: s.dealer[1]! });
    events.push({ type: 'dealer_done', total: 21, bust: false, blackjack: true });
    for (const hs of s.hands) for (const h of hs) h.done = true;
    return settle(s, events);
  }
  s.phase = 'playing';
  for (const hs of s.hands) for (const h of hs) if (handIsBlackjack(h)) h.done = true;
  nextTurn(s, events, null);
}

/** Move to the next hand that still plays, dealing a split hand's second card when it comes up. */
function nextTurn(s: BjState, events: BjEvent[], from: { seat: number; hand: number } | null): void {
  let i = from ? s.order.indexOf(from.seat) : 0;
  let hand = from ? from.hand + 1 : 0;
  for (; i < s.order.length; i++, hand = 0) {
    const seat = s.order[i]!;
    const hands = s.hands[seat]!;
    for (; hand < hands.length; hand++) {
      const h = hands[hand]!;
      if (h.cards.length === 1) {
        dealTo(s, events, seat, hand);
        if (handValue(h.cards).total === 21) h.done = true;
      }
      if (!h.done) {
        s.turn = { seat, hand };
        events.push({ type: 'turn', seat, hand });
        return;
      }
    }
  }
  s.turn = null;
  dealerPlays(s, events);
}

function play(s: BjState, seat: number, move: BjMove, events: BjEvent[]): void {
  const at = s.turn!;
  const hands = s.hands[seat]!;
  const h = hands[at.hand]!;
  const before = handValue(h.cards).total;
  const after = () => {
    const v = handValue(h.cards);
    events.push({ type: 'move', seat, hand: at.hand, move, before, total: v.total, soft: v.soft });
    if (v.total > 21) {
      h.done = true;
      h.outcome = 'bust';
      events.push({ type: 'busted', seat, hand: at.hand });
    } else if (v.total === 21) h.done = true;
  };
  switch (move) {
    case 'hit':
      dealTo(s, events, seat, at.hand);
      after();
      break;
    case 'stand': {
      h.done = true;
      const v = handValue(h.cards);
      events.push({ type: 'move', seat, hand: at.hand, move, before, total: v.total, soft: v.soft });
      break;
    }
    case 'double':
      s.chips[seat]! -= h.bet;
      s.paidIn[seat]! += h.bet;
      events.push({ type: 'doubled', seat, hand: at.hand, amount: h.bet });
      h.bet *= 2;
      h.doubled = true;
      dealTo(s, events, seat, at.hand);
      after();
      h.done = true;
      break;
    case 'surrender': {
      const refund = surrenderRefund(h.bet);
      s.chips[seat]! += refund;
      s.paidOut[seat]! += refund;
      h.done = true;
      h.outcome = 'surrender';
      events.push({ type: 'surrendered', seat, hand: at.hand, refund });
      break;
    }
    case 'split': {
      s.chips[seat]! -= h.bet;
      s.paidIn[seat]! += h.bet;
      const second = h.cards.pop()!;
      h.split = true;
      const fresh: BjHand = { cards: [second], bet: h.bet, doubled: false, split: true, done: false, outcome: null };
      hands.splice(at.hand + 1, 0, fresh);
      events.push({ type: 'split', seat, hand: at.hand, newHand: at.hand + 1, amount: h.bet });
      dealTo(s, events, seat, at.hand);
      if (h.cards[0]![0] === 'A') {
        // Split Aces get one card each (spec 23 §1.1).
        dealTo(s, events, seat, at.hand + 1);
        h.done = true;
        fresh.done = true;
      } else if (handValue(h.cards).total === 21) h.done = true;
      const v = handValue(h.cards);
      events.push({ type: 'move', seat, hand: at.hand, move, before, total: v.total, soft: v.soft });
      break;
    }
  }
  if (h.done) nextTurn(s, events, at);
}

/** The dealer's rule: draw to 17; with the soft-17 option, also draw on a soft 17. */
export function dealerShouldHit(cards: readonly Card[], rules: BlackjackRules): boolean {
  const v = handValue(cards);
  return v.total < 17 || (v.total === 17 && v.soft && rules.dealerHitsSoft17);
}

function dealerPlays(s: BjState, events: BjEvent[]): void {
  s.holeShown = true;
  events.push({ type: 'hole_revealed', card: s.dealer[1]! });
  // The dealer draws only if some hand still needs beating.
  const live = s.hands.some((hs) => hs.some((h) => h.outcome === null && !handIsBlackjack(h)));
  while (live && dealerShouldHit(s.dealer, s.rules)) dealTo(s, events, DEALER, 0);
  const v = handValue(s.dealer);
  events.push({ type: 'dealer_done', total: v.total, bust: v.total > 21, blackjack: false });
  settle(s, events);
}

function settle(s: BjState, events: BjEvent[]): void {
  const dv = handValue(s.dealer).total;
  const dealerBJ = isNatural(s.dealer);
  const dealerBust = dv > 21;
  const result: BjRoundResult = { net: Array(s.chips.length).fill(0), hands: [], dealerTotal: dv, dealerBust, dealerBlackjack: dealerBJ };
  for (const seat of s.order) {
    s.hands[seat]!.forEach((h, i) => {
      let outcome: BjOutcome;
      let paid = 0;
      if (h.outcome === 'surrender' || h.outcome === 'bust') outcome = h.outcome;
      else if (handIsBlackjack(h)) {
        outcome = dealerBJ ? 'push' : 'blackjack';
        paid = dealerBJ ? h.bet : h.bet + blackjackProfit(h.bet);
      } else if (dealerBJ) outcome = 'lose';
      else {
        const t = handValue(h.cards).total;
        outcome = dealerBust || t > dv ? 'win' : t === dv ? 'push' : 'lose';
        paid = outcome === 'win' ? 2 * h.bet : outcome === 'push' ? h.bet : 0;
      }
      h.outcome = outcome;
      h.done = true;
      s.chips[seat]! += paid;
      s.paidOut[seat]! += paid;
      result.hands.push({ seat, hand: i, outcome, bet: h.bet, paid, doubled: h.doubled });
      events.push({ type: 'settled', seat, hand: i, outcome, bet: h.bet, paid, doubled: h.doubled });
    });
  }
  for (let seat = 0; seat < s.chips.length; seat++) result.net[seat] = s.paidOut[seat]! - s.paidIn[seat]!;
  s.lastRound = result;
  s.phase = 'betting';
  s.turn = null;
  events.push({ type: 'round_over', result });
}
