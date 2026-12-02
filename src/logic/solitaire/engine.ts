/**
 * Solitaire rules engine (spec 20 §2–§6): the deal, legal moves, and their effects for Klondike,
 * FreeCell, Spider, Pyramid, and Golf. Pure and deterministic: `apply` never modifies its input.
 */
import { makeCard, newDeck, rankOf, type Card, type Suit } from '../core/cards.js';
import { Rng } from '../core/rng.js';
import type {
  ApplyResult,
  CardKey,
  Pile,
  PileKind,
  SolitaireEvent,
  SolitaireGame,
  SolitaireMove,
  SolitaireState,
  SolitaireVariant,
} from './types.js';

export const KLONDIKE_COLUMNS = 7;
export const FREECELL_COLUMNS = 8;
export const FREE_CELLS = 4;
export const SPIDER_COLUMNS = 10;
/** Spider: cards in the first deal of each column (columns 0–3 get one more). */
export const SPIDER_FIRST_DEAL = 54;
export const SPIDER_RUNS = 8;
export const PYRAMID_ROWS = 7;
export const PYRAMID_CARDS = 28;
/** Pyramid: the waste can be turned back into the stock this many times (three passes in all). */
export const PYRAMID_REDEALS = 2;
/** Pyramid: two cards are removed when their ranks add up to this (Ace 1, Jack 11, Queen 12, King 13). */
export const PAIR_TOTAL = 13;
export const GOLF_COLUMNS = 7;
export const GOLF_DEPTH = 5;

export const VARIANTS: Readonly<Record<SolitaireVariant, { game: SolitaireGame; option: number }>> = {
  'klondike-1': { game: 'klondike', option: 1 },
  'klondike-3': { game: 'klondike', option: 3 },
  freecell: { game: 'freecell', option: 1 },
  'spider-1': { game: 'spider', option: 1 },
  'spider-2': { game: 'spider', option: 2 },
  'spider-4': { game: 'spider', option: 4 },
  pyramid: { game: 'pyramid', option: 1 },
  golf: { game: 'golf', option: 1 },
};

export function variantOf(game: SolitaireGame, option: number): SolitaireVariant {
  if (game === 'klondike') return option === 3 ? 'klondike-3' : 'klondike-1';
  if (game === 'spider') return option === 4 ? 'spider-4' : option === 2 ? 'spider-2' : 'spider-1';
  return game;
}

// ------------------------------------------------------------------ cards

/** The card id of a card key (`QS:3` → `QS`), used for its face image. */
export const keyCard = (k: CardKey): Card => k.slice(0, 2) as Card;
/** Solitaire rank: Ace 1 … King 13 (the Ace is always low in these games). */
export const rank = (k: CardKey): number => {
  const r = rankOf(keyCard(k));
  return r === 14 ? 1 : r;
};
export const suit = (k: CardKey): Suit => k[1] as Suit;
export const isRed = (k: CardKey): boolean => suit(k) === 'H' || suit(k) === 'D';

/** Spider's suits for each option (spec 20 §4.1). */
export const SPIDER_SUITS: Readonly<Record<number, readonly Suit[]>> = { 1: ['S'], 2: ['S', 'H'], 4: ['C', 'D', 'S', 'H'] };

/** Spider's 104 cards before shuffling: each copy in turn, suits in the order above, Ace to King. */
export function spiderCards(suits: number): CardKey[] {
  const ss = SPIDER_SUITS[suits] ?? SPIDER_SUITS[1]!;
  const copies = 8 / ss.length;
  const out: CardKey[] = [];
  for (let n = 0; n < copies; n++) for (const s of ss) for (let r = 1; r <= 13; r++) out.push(`${makeCard(r === 1 ? 14 : r, s)}:${n}`);
  return out;
}

// ------------------------------------------------------------------ piles

const mk = (id: string, kind: PileKind, cards: CardKey[] = [], down = 0): Pile => ({ id, kind, cards, down });
const ids = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

export function pile(s: SolitaireState, id: string): Pile {
  const p = s.piles.find((x) => x.id === id);
  if (!p) throw new RangeError(`no pile ${id}`);
  return p;
}

export const pilesOf = (s: SolitaireState, kind: PileKind): Pile[] => s.piles.filter((p) => p.kind === kind);
const top = (p: Pile): CardKey | undefined => p.cards[p.cards.length - 1];
const clone = (s: SolitaireState): SolitaireState => ({ ...s, piles: s.piles.map((p) => ({ ...p, cards: [...p.cards] })) });

/** Pyramid place index → row and position in the row (row r holds r + 1 cards). */
export function pyramidRowCol(i: number): { row: number; col: number } {
  let row = 0;
  while (((row + 1) * (row + 2)) / 2 <= i) row++;
  return { row, col: i - (row * (row + 1)) / 2 };
}
export const pyramidIndex = (row: number, col: number): number => (row * (row + 1)) / 2 + col;

/** A pyramid card is available when no card covers it: the two below it in the next row are gone. */
export function pyramidExposed(s: SolitaireState, i: number): boolean {
  const { row, col } = pyramidRowCol(i);
  if (row === PYRAMID_ROWS - 1) return true;
  return pile(s, `p${pyramidIndex(row + 1, col)}`).cards.length === 0 && pile(s, `p${pyramidIndex(row + 1, col + 1)}`).cards.length === 0;
}

// ------------------------------------------------------------------ deal

export function deal(variant: SolitaireVariant, seed: number): SolitaireState {
  const { game, option } = VARIANTS[variant];
  const rng = new Rng(seed);
  const base = { variant, game, option, seed: seed >>> 0, moves: 0, redeals: 0, won: false };
  if (game === 'spider') {
    const deck = rng.shuffle(spiderCards(option));
    const cols = ids('t', SPIDER_COLUMNS).map((id) => mk(id, 'tableau'));
    for (let i = 0; i < SPIDER_FIRST_DEAL; i++) cols[i % SPIDER_COLUMNS]!.cards.push(deck[i]!);
    for (const c of cols) c.down = c.cards.length - 1;
    return {
      ...base,
      piles: [mk('stock', 'stock', deck.slice(SPIDER_FIRST_DEAL)), ...ids('f', SPIDER_RUNS).map((id) => mk(id, 'foundation')), ...cols],
    };
  }
  const deck: CardKey[] = rng.shuffle(newDeck());
  if (game === 'klondike') {
    const cols = ids('t', KLONDIKE_COLUMNS).map((id) => mk(id, 'tableau'));
    let k = 0;
    for (let r = 0; r < KLONDIKE_COLUMNS; r++) for (let c = r; c < KLONDIKE_COLUMNS; c++) cols[c]!.cards.push(deck[k++]!);
    cols.forEach((c, i) => (c.down = i));
    return {
      ...base,
      piles: [mk('stock', 'stock', deck.slice(k)), mk('waste', 'waste'), ...ids('f', 4).map((id) => mk(id, 'foundation')), ...cols],
    };
  }
  if (game === 'freecell') {
    const cols = ids('t', FREECELL_COLUMNS).map((id) => mk(id, 'tableau'));
    deck.forEach((c, i) => cols[i % FREECELL_COLUMNS]!.cards.push(c));
    return {
      ...base,
      piles: [...ids('c', FREE_CELLS).map((id) => mk(id, 'cell')), ...ids('f', 4).map((id) => mk(id, 'foundation')), ...cols],
    };
  }
  if (game === 'pyramid') {
    const places = ids('p', PYRAMID_CARDS).map((id, i) => mk(id, 'pyramid', [deck[i]!]));
    return { ...base, piles: [mk('stock', 'stock', deck.slice(PYRAMID_CARDS)), mk('waste', 'waste'), mk('f0', 'foundation'), ...places] };
  }
  // Golf: five rows of seven, one card starts the pile, the rest is the stock.
  const cols = ids('t', GOLF_COLUMNS).map((id) => mk(id, 'tableau'));
  let k = 0;
  for (let r = 0; r < GOLF_DEPTH; r++) for (const c of cols) c.cards.push(deck[k++]!);
  return { ...base, piles: [mk('stock', 'stock', deck.slice(k + 1)), mk('waste', 'waste', [deck[k]!]), ...cols] };
}

// ------------------------------------------------------------------ rules

/** FreeCell: how many cards can move together (spec 20 §3.3): (free cells + 1) × 2^(empty columns). */
export function freecellCapacity(s: SolitaireState, toEmptyColumn: boolean): number {
  const cells = pilesOf(s, 'cell').filter((p) => p.cards.length === 0).length;
  const empty = pilesOf(s, 'tableau').filter((p) => p.cards.length === 0).length - (toEmptyColumn ? 1 : 0);
  return (cells + 1) * 2 ** Math.max(0, empty);
}

/** Whether `cards` (bottom first) form a run that can move together in this game. */
function isRun(game: SolitaireGame, cards: readonly CardKey[]): boolean {
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1]!;
    const b = cards[i]!;
    if (rank(b) !== rank(a) - 1) return false;
    if (game === 'spider' ? suit(a) !== suit(b) : isRed(a) === isRed(b)) return false;
  }
  return true;
}

/** Why a move can't be made, or null if it can. */
export function moveError(s: SolitaireState, from: string, count: number, to: string): string | null {
  if (s.won) return 'the game is over';
  if (from === to) return 'same pile';
  const src = s.piles.find((p) => p.id === from);
  const dst = s.piles.find((p) => p.id === to);
  if (!src || !dst) return 'no such pile';
  if (!Number.isInteger(count) || count < 1 || count > src.cards.length - src.down) return 'those cards cannot move';
  const cards = src.cards.slice(-count);
  const bottom = cards[0]!;
  const onto = top(dst);
  const game = s.game;

  if (game === 'golf') {
    if (src.kind !== 'tableau' || dst.kind !== 'waste' || count !== 1) return 'only a column card can go onto the pile';
    return onto !== undefined && Math.abs(rank(bottom) - rank(onto)) === 1 ? null : 'the card must be one higher or lower';
  }
  if (game === 'pyramid') return 'use a pair';

  const movable: PileKind[] =
    game === 'klondike' ? ['waste', 'foundation', 'tableau'] : game === 'freecell' ? ['cell', 'tableau'] : ['tableau'];
  if (!movable.includes(src.kind)) return 'cards cannot move from there';
  if (src.kind !== 'tableau' && count !== 1) return 'only one card';
  if (src.kind === dst.kind && src.kind !== 'tableau') return 'cards cannot move there';
  if (!isRun(game, cards)) return 'those cards are not in sequence';

  if (dst.kind === 'foundation') {
    if (game === 'spider') return 'runs go to the foundations by themselves';
    if (count !== 1) return 'one card at a time';
    if (onto === undefined) return rank(bottom) === 1 ? null : 'a foundation starts with an Ace';
    return suit(onto) === suit(bottom) && rank(bottom) === rank(onto) + 1 ? null : 'same suit, one higher';
  }
  if (dst.kind === 'cell') {
    if (count !== 1) return 'a free cell holds one card';
    return onto === undefined ? null : 'that cell is full';
  }
  if (dst.kind !== 'tableau') return 'cards cannot go there';
  if (game === 'freecell' && count > freecellCapacity(s, onto === undefined)) return 'not enough free cells to move that many cards';
  if (onto === undefined) return game === 'klondike' && rank(bottom) !== 13 ? 'only a King can go in an empty column' : null;
  if (rank(bottom) !== rank(onto) - 1) return 'one lower than the card it goes on';
  if (game !== 'spider' && isRed(bottom) === isRed(onto)) return 'alternate red and black';
  return null;
}

/** A card the Pyramid player can use now: an uncovered pyramid card or the top of the waste. */
export function pyramidAvailable(s: SolitaireState, id: string): boolean {
  if (s.game !== 'pyramid') return false;
  const p = s.piles.find((x) => x.id === id);
  if (!p || p.cards.length === 0) return false;
  if (p.kind === 'waste') return true;
  return p.kind === 'pyramid' && pyramidExposed(s, Number(id.slice(1)));
}

export function pairError(s: SolitaireState, a: string, b: string | null): string | null {
  if (s.game !== 'pyramid') return 'pairs are a Pyramid move';
  if (s.won) return 'the game is over';
  if (!pyramidAvailable(s, a)) return 'that card is covered';
  const ra = rank(top(pile(s, a))!);
  if (b === null) return ra === PAIR_TOTAL ? null : 'only a King is removed alone';
  if (a === b) return 'two different cards';
  if (!pyramidAvailable(s, b)) return 'that card is covered';
  return ra + rank(top(pile(s, b))!) === PAIR_TOTAL ? null : `the two cards must add up to ${PAIR_TOTAL}`;
}

export function stockError(s: SolitaireState): string | null {
  if (s.won) return 'the game is over';
  const stock = s.piles.find((p) => p.kind === 'stock');
  if (!stock || stock.cards.length === 0) return 'the stock is empty';
  if (s.game === 'freecell') return 'no stock';
  if (s.game === 'spider' && pilesOf(s, 'tableau').some((p) => p.cards.length === 0)) return 'fill every column before dealing';
  return null;
}

export function redealError(s: SolitaireState): string | null {
  if (s.won) return 'the game is over';
  if (s.game !== 'klondike' && s.game !== 'pyramid') return 'no redeal in this game';
  if (pile(s, 'stock').cards.length > 0) return 'the stock is not empty';
  if (pile(s, 'waste').cards.length === 0) return 'nothing to turn over';
  if (s.game === 'pyramid' && s.redeals >= PYRAMID_REDEALS) return 'no more passes through the stock';
  return null;
}

export function isWon(s: SolitaireState): boolean {
  if (s.game === 'pyramid') return pilesOf(s, 'pyramid').every((p) => p.cards.length === 0);
  if (s.game === 'golf') return pilesOf(s, 'tableau').every((p) => p.cards.length === 0);
  const done = pilesOf(s, 'foundation').reduce((n, p) => n + p.cards.length, 0);
  return done === (s.game === 'spider' ? 104 : 52);
}

/** Cards cleared so far and the number to clear for a win (spec 20 §7: progress). */
export function progress(s: SolitaireState): { done: number; total: number } {
  if (s.game === 'pyramid')
    return { done: PYRAMID_CARDS - pilesOf(s, 'pyramid').filter((p) => p.cards.length > 0).length, total: PYRAMID_CARDS };
  if (s.game === 'golf')
    return {
      done: GOLF_COLUMNS * GOLF_DEPTH - pilesOf(s, 'tableau').reduce((n, p) => n + p.cards.length, 0),
      total: GOLF_COLUMNS * GOLF_DEPTH,
    };
  const total = s.game === 'spider' ? 104 : 52;
  return { done: pilesOf(s, 'foundation').reduce((n, p) => n + p.cards.length, 0), total };
}

// ------------------------------------------------------------------ apply

/** Turn over a column's top card once the cards on it are gone. */
function flip(p: Pile, ev: SolitaireEvent[]): void {
  if (p.kind === 'tableau' && p.cards.length > 0 && p.down >= p.cards.length) {
    p.down = p.cards.length - 1;
    ev.push({ type: 'flipped', pile: p.id, card: top(p)! });
  }
}

/** Spider: a full King-to-Ace run of one suit on top of a column goes to the next empty foundation. */
function completeRuns(s: SolitaireState, p: Pile, ev: SolitaireEvent[]): void {
  if (p.cards.length - p.down < 13) return;
  const run = p.cards.slice(-13);
  if (rank(run[0]!) !== 13 || !isRun('spider', run)) return;
  const f = pilesOf(s, 'foundation').find((x) => x.cards.length === 0)!;
  p.cards.length -= 13;
  f.cards.push(...run);
  ev.push({ type: 'run_completed', pile: p.id, to: f.id, cards: run }, { type: 'milestone', pile: f.id });
  flip(p, ev);
}

export function apply(state: SolitaireState, m: SolitaireMove): ApplyResult {
  const s = clone(state);
  const ev: SolitaireEvent[] = [];
  if (m.kind === 'move') {
    const err = moveError(state, m.from, m.count, m.to);
    if (err) return { ok: false, error: err };
    const src = pile(s, m.from);
    const dst = pile(s, m.to);
    const cards = src.cards.splice(src.cards.length - m.count, m.count);
    dst.cards.push(...cards);
    ev.push({ type: 'moved', from: m.from, to: m.to, cards });
    if (dst.kind === 'foundation') {
      ev.push({ type: 'to_foundation', card: cards[0]! });
      if (rank(cards[0]!) === 13) ev.push({ type: 'milestone', pile: dst.id });
    }
    if (s.game === 'golf' && src.cards.length === 0) ev.push({ type: 'milestone', pile: src.id });
    flip(src, ev);
    if (s.game === 'spider') completeRuns(s, dst, ev);
  } else if (m.kind === 'stock') {
    const err = stockError(state);
    if (err) return { ok: false, error: err };
    const stock = pile(s, 'stock');
    if (s.game === 'spider') {
      const cols = pilesOf(s, 'tableau');
      const drawn: CardKey[] = [];
      for (const c of cols) {
        const card = stock.cards.pop();
        if (card === undefined) break;
        c.cards.push(card);
        drawn.push(card);
      }
      ev.push({ type: 'drew', cards: drawn });
      for (const c of cols) completeRuns(s, c, ev);
    } else {
      const waste = pile(s, 'waste');
      const n = s.game === 'klondike' ? Math.min(s.option, stock.cards.length) : 1;
      const drawn: CardKey[] = [];
      for (let i = 0; i < n; i++) drawn.push(stock.cards.pop()!);
      waste.cards.push(...drawn);
      ev.push({ type: 'drew', cards: drawn });
    }
  } else if (m.kind === 'redeal') {
    const err = redealError(state);
    if (err) return { ok: false, error: err };
    const waste = pile(s, 'waste');
    pile(s, 'stock').cards = [...waste.cards].reverse();
    waste.cards = [];
    s.redeals += 1;
    ev.push({ type: 'redealt' });
  } else {
    const err = pairError(state, m.a, m.b);
    if (err) return { ok: false, error: err };
    const removed: CardKey[] = [];
    const rowsBefore = pyramidRowsLeft(s);
    for (const id of m.b === null ? [m.a] : [m.a, m.b]) removed.push(pile(s, id).cards.pop()!);
    pile(s, 'f0').cards.push(...removed);
    ev.push({ type: 'paired', cards: removed });
    if (pyramidRowsLeft(s) < rowsBefore) ev.push({ type: 'milestone', pile: 'f0' });
  }
  s.moves += 1;
  if (isWon(s)) {
    s.won = true;
    ev.push({ type: 'won' });
  }
  return { ok: true, state: s, events: ev };
}

/** Pyramid rows that still hold at least one card. */
function pyramidRowsLeft(s: SolitaireState): number {
  let n = 0;
  for (let r = 0; r < PYRAMID_ROWS; r++) {
    for (let c = 0; c <= r; c++) {
      if (pile(s, `p${pyramidIndex(r, c)}`).cards.length > 0) {
        n++;
        break;
      }
    }
  }
  return n;
}

/** Every legal action in this state (moves of every movable group to every pile that takes it). */
export function legalMoves(s: SolitaireState): SolitaireMove[] {
  if (s.won) return [];
  const out: SolitaireMove[] = [];
  if (s.game === 'pyramid') {
    const avail = s.piles.filter((p) => pyramidAvailable(s, p.id)).map((p) => p.id);
    avail.forEach((a, i) => {
      if (!pairError(s, a, null)) out.push({ kind: 'pair', a, b: null });
      for (const b of avail.slice(i + 1)) if (!pairError(s, a, b)) out.push({ kind: 'pair', a, b });
    });
  } else {
    for (const src of s.piles) {
      const up = src.cards.length - src.down;
      for (let count = 1; count <= up; count++) {
        for (const dst of s.piles) if (!moveError(s, src.id, count, dst.id)) out.push({ kind: 'move', from: src.id, count, to: dst.id });
      }
    }
  }
  if (!stockError(s)) out.push({ kind: 'stock' });
  if (!redealError(s)) out.push({ kind: 'redeal' });
  return out;
}
