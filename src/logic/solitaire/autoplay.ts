/**
 * A simple automatic player (spec 20 §7.4): it follows the Hint button until the game is won or
 * stuck. Used by the self-playing demo table and by the tests that measure how often each variant
 * can be won. It is not meant to play well.
 */
import { apply } from './engine.js';
import { canFinish, finishMove, hint, isStuck, positionKey } from './hints.js';
import type { SolitaireMove, SolitaireState } from './types.js';

/** The automatic player's next action, or null when it has nothing left to try. */
export function autoMove(s: SolitaireState, recentStock: number, seen?: ReadonlySet<string>): SolitaireMove | null {
  if (s.won) return null;
  if (canFinish(s)) return finishMove(s);
  const m = hint(s, seen);
  if (!m) return null;
  // Going round the stock again and again without a helpful move means it's stuck.
  const stockCards = s.piles.filter((p) => p.kind === 'stock' || p.kind === 'waste').reduce((n, p) => n + p.cards.length, 0);
  if ((m.kind === 'stock' || m.kind === 'redeal') && recentStock > stockCards + 2) return null;
  return m;
}

/** Play a whole game with autoMove. Returns the final state and the number of actions. */
export function autoplay(start: SolitaireState, maxActions = 3000): { state: SolitaireState; actions: number; stuck: boolean } {
  let s = start;
  let stockRun = 0;
  const seen = new Set([positionKey(s)]);
  for (let i = 0; i < maxActions; i++) {
    const m = autoMove(s, stockRun, seen);
    if (!m) return { state: s, actions: i, stuck: !s.won };
    const r = apply(s, m);
    if (!r.ok) throw new Error(`autoplay chose an illegal move: ${r.error}`);
    stockRun = m.kind === 'stock' || m.kind === 'redeal' ? stockRun + 1 : 0;
    s = r.state;
    seen.add(positionKey(s));
  }
  return { state: s, actions: maxActions, stuck: isStuck(s) };
}
