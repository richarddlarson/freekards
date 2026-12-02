/**
 * Helpful moves (spec 20 §7): the Hint button, "No more moves" detection, the Finish button, and
 * where a tapped card goes. Engine-neutral and pure.
 */
import { apply, isRed, legalMoves, moveError, pile, pilesOf, pyramidRowCol, rank, suit } from './engine.js';
import type { CardKey, Pile, SolitaireMove, SolitaireState } from './types.js';

export interface ScoredMove {
  move: SolitaireMove;
  /** Higher is more helpful (spec 20 §7.1). */
  score: number;
}

const top = (p: Pile): CardKey | undefined => p.cards[p.cards.length - 1];

/** Can this card go to some foundation right now? */
function goesToFoundation(s: SolitaireState, card: CardKey | undefined): boolean {
  if (card === undefined || s.game === 'spider') return false;
  return pilesOf(s, 'foundation').some((f) => {
    const t = top(f);
    return t === undefined ? rank(card) === 1 : suit(t) === suit(card) && rank(card) === rank(t) + 1;
  });
}

/** FreeCell: how many cards sit on top of the shallowest card in this column that a foundation needs next. */
function neededDepth(s: SolitaireState, col: Pile): number | null {
  if (col.kind !== 'tableau') return null;
  const next = new Set(pilesOf(s, 'foundation').map((f) => (top(f) === undefined ? null : `${suit(top(f)!)}${rank(top(f)!) + 1}`)));
  const aceNeeded = pilesOf(s, 'foundation').some((f) => f.cards.length === 0);
  let best: number | null = null;
  col.cards.forEach((k, i) => {
    const wanted = (rank(k) === 1 && aceNeeded) || next.has(`${suit(k)}${rank(k)}`);
    const above = col.cards.length - 1 - i;
    if (wanted && above > 0 && (best === null || above < best)) best = above;
  });
  return best;
}

/** How helpful one legal move is; 0 means it doesn't help (it would only shuffle cards around). */
export function moveScore(s: SolitaireState, m: SolitaireMove): number {
  if (m.kind === 'stock' || m.kind === 'redeal') return 0;
  if (m.kind === 'pair') {
    if (m.b === null) return 90;
    const depth = (id: string) => (id === 'waste' ? -1 : pyramidRowCol(Number(id.slice(1))).row);
    const both = m.a !== 'waste' && m.b !== 'waste';
    return (both ? 70 : 50) + Math.max(depth(m.a), depth(m.b));
  }
  const src = pile(s, m.from);
  const dst = pile(s, m.to);
  const moved = src.cards.slice(-m.count);
  const bottom = moved[0]!;
  const below = src.cards[src.cards.length - m.count - 1];
  const reveals = src.kind === 'tableau' && src.down > 0 && m.count === src.cards.length - src.down;
  const empties = src.kind === 'tableau' && m.count === src.cards.length;
  const ontoEmpty = dst.cards.length === 0;

  if (s.game === 'golf') return 50 + src.cards.length;
  if (dst.kind === 'foundation') return 100 + (reveals ? 20 : 0);
  if (s.game === 'klondike') {
    if (src.kind === 'foundation') return 0;
    if (src.kind === 'waste') return 60;
    if (reveals) return 80 + src.down;
    // A King (with its cards) already at the bottom of a column gains nothing from another empty column.
    if (empties) return ontoEmpty ? 0 : 30;
    if (goesToFoundation(s, below)) return 70;
    return 0;
  }
  if (s.game === 'freecell') {
    if (src.kind === 'cell') return dst.kind === 'cell' ? 0 : ontoEmpty ? 15 : 60;
    if (goesToFoundation(s, below)) return dst.kind === 'cell' ? 45 : 70;
    // Digging toward a card a foundation needs next: the fewer cards still above it, the better.
    const dig = neededDepth(s, src);
    if (dig !== null && m.count <= dig) return (dst.kind === 'cell' ? 35 : 38) - dig;
    if (dst.kind === 'cell') return 0;
    if (empties) return ontoEmpty ? 0 : 50;
    // Moving a run off a card it already follows doesn't help.
    const inSequence = below !== undefined && rank(below) === rank(bottom) + 1 && isRed(below) !== isRed(bottom);
    if (inSequence) return 0;
    return ontoEmpty ? 20 : 40;
  }
  // Spider
  if (reveals) return 80 + src.down;
  if (empties) return ontoEmpty ? 0 : 50;
  const sameSuitTarget = !ontoEmpty && suit(top(dst)!) === suit(bottom);
  const followsBelow = below !== undefined && rank(below) === rank(bottom) + 1;
  const sameSuitBelow = followsBelow && suit(below!) === suit(bottom);
  if (sameSuitTarget && !sameSuitBelow) return 60;
  if (!followsBelow) return ontoEmpty ? 15 : 30;
  return 0;
}

/** Helpful moves, best first (ties keep the order of `legalMoves`). Stock and redeal actions are not included. */
export function usefulMoves(s: SolitaireState): ScoredMove[] {
  return legalMoves(s)
    .map((move) => ({ move, score: moveScore(s, move) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** A position's identity (every pile's cards and face-down count), to spot moves that go round in circles. */
export function positionKey(s: SolitaireState): string {
  return s.piles.map((p) => `${p.cards.join(',')}/${p.down}`).join('|');
}

/**
 * The Hint button's suggestion: the most helpful move that doesn't lead back to a position in
 * `seen` (the positions earlier in this game), else the stock (draw, deal) or a redeal, else null.
 */
export function hint(s: SolitaireState, seen?: ReadonlySet<string>): SolitaireMove | null {
  for (const { move } of usefulMoves(s)) {
    if (!seen) return move;
    const r = apply(s, move);
    if (r.ok && !seen.has(positionKey(r.state))) return move;
  }
  const legal = legalMoves(s);
  return legal.find((m) => m.kind === 'stock') ?? legal.find((m) => m.kind === 'redeal') ?? null;
}

/**
 * "No more moves" (spec 20 §7.2). Golf, Pyramid, FreeCell: no legal action at all. Spider: the stock
 * is empty and nothing helpful is left. Klondike: nothing helpful anywhere in a full pass through
 * the stock.
 */
export function isStuck(s: SolitaireState): boolean {
  if (s.won) return false;
  if (s.game === 'golf' || s.game === 'pyramid' || s.game === 'freecell') return legalMoves(s).length === 0;
  if (s.game === 'spider') return pile(s, 'stock').cards.length === 0 && usefulMoves(s).length === 0;
  let t = s;
  const steps = Math.ceil((pile(s, 'stock').cards.length + pile(s, 'waste').cards.length) / s.option) + 2;
  for (let i = 0; i <= steps; i++) {
    if (usefulMoves(t).length > 0) return false;
    const next = legalMoves(t).find((m) => m.kind === 'stock' || m.kind === 'redeal');
    if (!next) return true;
    const r = apply(t, next);
    if (!r.ok) return true;
    t = r.state;
  }
  return true;
}

/**
 * Whether the rest of the game can be played out by itself (the Finish button, spec 20 §7.3):
 * Klondike with every card face up and the stock and waste empty; FreeCell with every column in
 * descending order. Other games never finish by themselves.
 */
export function canFinish(s: SolitaireState): boolean {
  if (s.won) return false;
  const cols = pilesOf(s, 'tableau');
  if (s.game === 'klondike')
    return pile(s, 'stock').cards.length === 0 && pile(s, 'waste').cards.length === 0 && cols.every((c) => c.down === 0);
  if (s.game === 'freecell') return cols.every((c) => c.cards.every((k, i) => i === 0 || rank(k) <= rank(c.cards[i - 1]!)));
  return false;
}

/** The next move of a Finish: the lowest card that can go to a foundation. */
export function finishMove(s: SolitaireState): SolitaireMove | null {
  let best: { move: SolitaireMove; r: number } | null = null;
  for (const src of s.piles) {
    if (src.kind === 'foundation' || src.cards.length === 0) continue;
    const card = top(src)!;
    for (const f of pilesOf(s, 'foundation')) {
      if (moveError(s, src.id, 1, f.id) === null && (best === null || rank(card) < best.r))
        best = { move: { kind: 'move', from: src.id, count: 1, to: f.id }, r: rank(card) };
    }
  }
  return best?.move ?? null;
}

/**
 * Where a tapped card goes (spec 20 §8.3): the most helpful legal move of that card (and the cards
 * on it). Moves that don't help still count here, since the player chose the card; a foundation
 * comes first, then a column with cards, then an empty column, then a free cell.
 */
export function tapMove(s: SolitaireState, pileId: string, index: number): SolitaireMove | null {
  const src = s.piles.find((p) => p.id === pileId);
  if (!src || index < src.down || index >= src.cards.length) return null;
  const count = src.cards.length - index;
  const options: { move: SolitaireMove; rankOrder: number; score: number }[] = [];
  for (const dst of s.piles) {
    if (moveError(s, pileId, count, dst.id) !== null) continue;
    const move: SolitaireMove = { kind: 'move', from: pileId, count, to: dst.id };
    const order =
      dst.kind === 'foundation'
        ? 0
        : dst.kind === 'waste'
          ? 0
          : dst.kind === 'tableau' && dst.cards.length > 0
            ? 1
            : dst.kind === 'tableau'
              ? 2
              : 3;
    options.push({ move, rankOrder: order, score: moveScore(s, move) });
  }
  options.sort((a, b) => a.rankOrder - b.rankOrder || b.score - a.score);
  return options[0]?.move ?? null;
}
