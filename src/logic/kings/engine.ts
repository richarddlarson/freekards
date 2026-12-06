/**
 * Kings Corners rules engine (spec 21). Pure and deterministic: `applyKingsAction(state, action)`
 * returns a new state and the events produced. The input state is never mutated.
 */
import { newDeck, rankOf, suitOf, type Card } from '../core/cards.js';
import { Rng } from '../core/rng.js';
import {
  FOUNDATIONS,
  KingsRuleError,
  type KingsAction,
  type KingsEvent,
  type KingsGameResult,
  type KingsHandResult,
  type KingsOptions,
  type KingsState,
  type KingsStep,
  type PileIndex,
  type Player,
} from './types.js';

export const KINGS_HAND_SIZE = 7;
export const KINGS_MIN_PLAYERS = 2;
export const KINGS_MAX_PLAYERS = 4;
export const DEFAULT_KINGS_TARGET = 25;
/** The game lengths offered on the setup screen (null = a single hand). */
export const KINGS_TARGETS: readonly (number | null)[] = [25, 50, null];
/** Penalty for a King left in hand; every other card counts 1 (spec 21 §4). */
export const KING_PENALTY = 10;
export const CARD_PENALTY = 1;

const ALL_PILES: readonly PileIndex[] = [0, 1, 2, 3, 4, 5, 6, 7];

/** Ace low: A = 1 … K = 13. */
export function kingsRank(c: Card): number {
  const r = rankOf(c);
  return r === 14 ? 1 : r;
}

export const isRed = (c: Card): boolean => suitOf(c) === 'H' || suitOf(c) === 'D';
export const isKing = (c: Card): boolean => c[0] === 'K';
export const isCorner = (p: PileIndex): boolean => p >= 4;

/** `card` goes on `top`: one rank lower and the opposite color. */
export function fits(top: Card, card: Card): boolean {
  return kingsRank(card) === kingsRank(top) - 1 && isRed(card) !== isRed(top);
}

export function penaltyOf(c: Card): number {
  return isKing(c) ? KING_PENALTY : CARD_PENALTY;
}

export function handPenalty(hand: readonly Card[]): number {
  return hand.reduce((n, c) => n + penaltyOf(c), 0);
}

export function nextPlayer(s: { players: number }, p: Player): Player {
  return (p + 1) % s.players;
}

/** The computer player on the human's right deals the first hand, so the human plays first. */
export function firstDealer(players: number): Player {
  return players - 1;
}

function clone(s: KingsState): KingsState {
  return {
    ...s,
    hands: s.hands.map((h) => [...h]),
    stock: [...s.stock],
    piles: s.piles.map((p) => [...p]),
    scores: [...s.scores],
    handsWon: [...s.handsWon],
  };
}

export function createKingsGame(o: KingsOptions): KingsState {
  const players = Math.round(o.players);
  if (!(players >= KINGS_MIN_PLAYERS && players <= KINGS_MAX_PLAYERS)) throw new KingsRuleError('Kings Corners needs 2 to 4 players');
  return {
    players,
    draw: o.draw ?? 'end',
    mustPlay: o.mustPlay ?? false,
    mustDraw: o.mustDraw ?? false,
    targetScore: o.targetScore === undefined ? DEFAULT_KINGS_TARGET : o.targetScore,
    phase: 'deal',
    handNumber: 0,
    // The deal action moves the dealer on first.
    dealer: (firstDealer(players) + players - 1) % players,
    turn: 0,
    turnNumber: 0,
    hands: Array.from({ length: players }, () => []),
    stock: [],
    piles: ALL_PILES.map(() => []),
    drewThisTurn: false,
    playedThisTurn: 0,
    passes: 0,
    scores: Array.from({ length: players }, () => 0),
    handsWon: Array.from({ length: players }, () => 0),
    lastHand: null,
    result: null,
    rngState: o.seed >>> 0,
  };
}

/** Whether `card` may go on pile `pile` now (by the pile alone: it doesn't check whose card it is). */
export function canPlayOn(s: KingsState, card: Card, pile: PileIndex): boolean {
  const p = s.piles[pile]!;
  const top = p.at(-1);
  if (top) return fits(top, card);
  return isCorner(pile) ? isKing(card) : true;
}

/** Whether the whole pile `from` may move onto `to` now (spec 21 §2). */
export function canMove(s: KingsState, from: PileIndex, to: PileIndex): boolean {
  if (from === to) return false;
  const src = s.piles[from]!;
  const bottom = src[0];
  if (!bottom) return false;
  const top = s.piles[to]!.at(-1);
  if (top) return fits(top, bottom);
  // An empty corner takes a pile only from a foundation, and only one with a King at the bottom.
  return isCorner(to) && !isCorner(from) && isKing(bottom);
}

/** The start-of-turn draw is still owed. */
export function mustDrawFirst(s: KingsState): boolean {
  return s.phase === 'play' && s.draw === 'start' && !s.drewThisTurn && s.stock.length > 0;
}

/** Every card the player could play from their hand now, with where it could go. */
export function legalPlays(s: KingsState, player: Player): { card: Card; pile: PileIndex }[] {
  if (s.phase !== 'play' || s.turn !== player || mustDrawFirst(s)) return [];
  const out: { card: Card; pile: PileIndex }[] = [];
  for (const card of s.hands[player]!) for (const pile of ALL_PILES) if (canPlayOn(s, card, pile)) out.push({ card, pile });
  return out;
}

/** Every pile move the player could make now. */
export function legalMoves(s: KingsState, player: Player): { from: PileIndex; to: PileIndex }[] {
  if (s.phase !== 'play' || s.turn !== player || mustDrawFirst(s)) return [];
  const out: { from: PileIndex; to: PileIndex }[] = [];
  for (const from of ALL_PILES) for (const to of ALL_PILES) if (canMove(s, from, to)) out.push({ from, to });
  return out;
}

/** Why the player can't finish their turn now, or null if they can (spec 21 §2). */
export function cannotFinishReason(s: KingsState, player: Player): string | null {
  if (s.phase !== 'play' || s.turn !== player) return 'not your turn';
  if (mustDrawFirst(s)) return 'draw first';
  if (s.mustPlay && legalPlays(s, player).length > 0) return 'a card that can be played must be played';
  return null;
}

/** How the current player finishes their turn: by drawing (end-of-turn timing with stock left) or by ending it. */
export function finishAction(s: KingsState): 'draw' | 'end_turn' {
  return s.draw === 'end' && s.stock.length > 0 ? 'draw' : 'end_turn';
}

/**
 * Draw at end of turn, with stock left: the player has played a card from the hand this turn and the
 * draw is optional (not mustDraw), so they may also end the turn without drawing (spec 21 §3, D-138).
 */
export function mayEndWithoutDrawing(s: KingsState): boolean {
  return finishAction(s) === 'draw' && !s.mustDraw && s.playedThisTurn > 0;
}

/** Lowest score wins; standard competition ranking (ties share the better place). */
export function kingsPlaces(scores: readonly number[]): number[] {
  return scores.map((x) => 1 + scores.filter((o) => o < x).length);
}

export function kingsGameOver(s: KingsState): boolean {
  if (s.targetScore === null) return s.handNumber >= 1;
  return s.scores.some((x) => x >= s.targetScore!);
}

function ev<T extends KingsEvent['type']>(s: KingsState, type: T, player: Player | null, cards: Card[], extra: object = {}): KingsEvent {
  return { type, player, cards, scores: [...s.scores], ...extra } as KingsEvent;
}

function startTurn(s: KingsState, p: Player): void {
  s.turn = p;
  s.turnNumber += 1;
  s.drewThisTurn = false;
  s.playedThisTurn = 0;
}

function endHand(s: KingsState, events: KingsEvent[], outPlayer: Player | null): void {
  const points = s.hands.map(handPenalty);
  const result: KingsHandResult = {
    endedBy: outPlayer === null ? 'blocked' : 'out',
    outPlayer,
    cardsLeft: s.hands.map((h) => [...h]),
    points,
  };
  points.forEach((n, i) => (s.scores[i]! += n));
  if (outPlayer !== null) s.handsWon[outPlayer]! += 1;
  s.lastHand = result;
  s.phase = 'hand_over';
  events.push(ev(s, 'hand_scored', outPlayer, [], { result }));
}

function deal(s: KingsState, events: KingsEvent[]): void {
  const rng = new Rng(s.rngState);
  const deck = rng.shuffle(newDeck());
  s.rngState = rng.state;
  s.handNumber += 1;
  s.dealer = nextPlayer(s, s.dealer);
  s.hands = s.hands.map(() => []);
  for (let k = 0; k < KINGS_HAND_SIZE * s.players; k++) s.hands[(s.dealer + 1 + k) % s.players]!.push(deck.pop()!);
  s.piles = ALL_PILES.map(() => []);
  for (const f of FOUNDATIONS) s.piles[f]!.push(deck.pop()!);
  s.stock = deck;
  s.passes = 0;
  s.lastHand = null;
  s.phase = 'play';
  startTurn(s, nextPlayer(s, s.dealer));
  events.push(ev(s, 'hand_started', s.dealer, [], { handNumber: s.handNumber }));
  events.push(
    ev(
      s,
      'cards_dealt',
      null,
      FOUNDATIONS.map((f) => s.piles[f]![0]!),
    ),
  );
}

/** End the current player's turn (after a draw or an end_turn) and check for a blocked hand. */
function passTurn(s: KingsState, events: KingsEvent[], drew: boolean): void {
  const p = s.turn;
  events.push(ev(s, 'turn_ended', p, [], { played: s.playedThisTurn }));
  s.passes = s.playedThisTurn > 0 || drew || s.drewThisTurn ? 0 : s.passes + 1;
  if (s.stock.length === 0 && s.passes >= s.players) {
    events.push(ev(s, 'hand_blocked', null, []));
    endHand(s, events, null);
    return;
  }
  startTurn(s, nextPlayer(s, p));
}

export function applyKingsAction(state: KingsState, action: KingsAction): KingsStep {
  const s = clone(state);
  const events: KingsEvent[] = [];
  const reject = (m: string): never => {
    throw new KingsRuleError(m);
  };
  const inTurn = (player: Player) => {
    if (s.phase !== 'play') reject('not in play');
    if (player !== s.turn) reject('not your turn');
  };

  switch (action.type) {
    case 'deal':
      if (s.phase !== 'deal') reject('not time to deal');
      deal(s, events);
      break;

    case 'draw': {
      inTurn(action.player);
      if (s.stock.length === 0) reject('the stock is empty');
      if (s.draw === 'start') {
        if (s.drewThisTurn) reject('you have already drawn this turn');
      } else if (s.mustPlay && legalPlays(s, action.player).length > 0) {
        reject('a card that can be played must be played');
      }
      const card = s.stock.pop()!;
      s.hands[action.player]!.push(card);
      events.push(ev(s, 'drew', action.player, [card]));
      if (s.draw === 'start') s.drewThisTurn = true;
      else passTurn(s, events, true);
      break;
    }

    case 'play': {
      inTurn(action.player);
      if (mustDrawFirst(s)) reject('draw first');
      const hand = s.hands[action.player]!;
      if (!hand.includes(action.card)) reject('card not in hand');
      if (!(action.pile >= 0 && action.pile <= 7)) reject('no such pile');
      if (!canPlayOn(s, action.card, action.pile)) reject('the card does not go there');
      const wasEmpty = s.piles[action.pile]!.length === 0;
      hand.splice(hand.indexOf(action.card), 1);
      s.piles[action.pile]!.push(action.card);
      s.playedThisTurn += 1;
      const kind = !wasEmpty ? 'build' : isCorner(action.pile) ? 'corner' : 'space';
      events.push(ev(s, 'played', action.player, [action.card], { pile: action.pile, kind, left: hand.length }));
      if (hand.length === 0) {
        events.push(ev(s, 'went_out', action.player, []));
        endHand(s, events, action.player);
      }
      break;
    }

    case 'move': {
      inTurn(action.player);
      if (mustDrawFirst(s)) reject('draw first');
      if (!canMove(s, action.from, action.to)) reject('that pile does not go there');
      const cards = s.piles[action.from]!;
      s.piles[action.to]!.push(...cards);
      s.piles[action.from] = [];
      events.push(ev(s, 'moved', action.player, [...cards], { from: action.from, to: action.to }));
      break;
    }

    case 'end_turn': {
      inTurn(action.player);
      if (finishAction(s) === 'draw' && !mayEndWithoutDrawing(s)) reject('draw a card to end your turn');
      const why = cannotFinishReason(s, action.player);
      if (why) reject(why);
      passTurn(s, events, false);
      break;
    }

    case 'continue': {
      if (s.phase !== 'hand_over') reject('not at the end of a hand');
      if (kingsGameOver(s)) {
        const best = Math.min(...s.scores);
        const result: KingsGameResult = { winners: s.scores.flatMap((x, i) => (x === best ? [i] : [])), places: kingsPlaces(s.scores) };
        s.result = result;
        s.phase = 'game_over';
        events.push(ev(s, 'game_won', result.winners[0]!, [], { result }));
      } else {
        s.phase = 'deal';
      }
      break;
    }
  }
  return { state: s, events };
}

/** Every pile index, for callers that loop over the layout. */
export const KINGS_PILES = ALL_PILES;
