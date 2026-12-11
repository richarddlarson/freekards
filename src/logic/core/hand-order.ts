/**
 * The player's own arrangement of their hand (spec 16 §2.1, D-142). Engine-neutral: a runtime keeps
 * the custom order (or null for the automatic one) and asks these functions where each card goes.
 *
 * - Every game has an automatic order for the hand (sorted by the Card order setting).
 * - Once the player moves a card, the hand keeps their order. Cards that leave the hand drop out.
 * - A card that joins the hand (a passed card, a draw) goes next to the card it would follow in the
 *   automatic order, so it lands near its natural neighbours wherever the player put them.
 */
import type { Card } from './cards.js';

/**
 * The hand in display order. `sorted` is the whole hand in its automatic order; `custom` is the
 * player's last arrangement (it may hold cards no longer in the hand, and lack new ones), or null.
 */
export function arrangeHand(sorted: readonly Card[], custom: readonly Card[] | null): Card[] {
  if (!custom) return [...sorted];
  const inHand = new Set(sorted);
  const out = custom.filter((c) => inHand.has(c));
  const placed = new Set(out);
  sorted.forEach((card, i) => {
    if (placed.has(card)) return;
    // After the nearest card before it in the automatic order that is already placed; else first.
    let at = 0;
    for (let j = i - 1; j >= 0; j--) {
      const k = out.indexOf(sorted[j]!);
      if (k >= 0) {
        at = k + 1;
        break;
      }
    }
    out.splice(at, 0, card);
    placed.add(card);
  });
  return out;
}

/** `order` with `card` taken out and put back at index `to` (clamped to the hand). */
export function moveCard(order: readonly Card[], card: Card, to: number): Card[] {
  const out = order.filter((c) => c !== card);
  if (out.length === order.length) return [...order];
  out.splice(Math.max(0, Math.min(out.length, to)), 0, card);
  return out;
}

/** The index of the slot whose center is nearest `x` (slot centers in left-to-right order). */
export function nearestSlot(xs: readonly number[], x: number): number {
  let best = 0;
  for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i]! - x) < Math.abs(xs[best]! - x)) best = i;
  return best;
}

export function sameOrder(a: readonly Card[], b: readonly Card[]): boolean {
  return a.length === b.length && a.every((c, i) => c === b[i]);
}
