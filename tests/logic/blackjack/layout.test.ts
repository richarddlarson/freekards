import { describe, expect, it } from 'vitest';
import { CARD_H, CARD_W, fitViewport, LAYOUT } from '../../../src/logic/layout/table.js';
import {
  badgeSide,
  blackjackLayout,
  BLACKJACK_LAYOUT,
  dealerCardPlacement,
  handBadgeSpot,
  handCardPlacement,
  SPOT_COUNT,
} from '../../../src/logic/layout/blackjack-table.js';

/** The widest badge text, "Blackjack! +375" at 26 px bold, is about this wide. */
const WIDEST_BADGE = 220;

describe('blackjack table layout (spec 23 §4.2)', () => {
  for (const [w, h] of [
    [1920, 1280],
    [1920, 1080],
    [1440, 1080],
    [2560, 1600],
  ] as const) {
    const L = blackjackLayout(fitViewport(w, h));
    const inside = (p: { x: number; y: number }, margin = 0) =>
      p.x > margin && p.x < L.base.width - margin && p.y > margin && p.y < L.base.height - margin;

    it(`keeps every spot, portrait, stack, card, and badge on the table (${w}×${h})`, () => {
      for (const p of [...L.spots, ...L.stacks, L.meter, L.shoe, L.discard, L.dealer, L.prompt, L.buttons])
        expect(inside(p, 40)).toBe(true);
      for (let pos = 1; pos < SPOT_COUNT; pos++) {
        const p = L.portraits[pos]!;
        expect(p.x - LAYOUT.portraitSize / 2).toBeGreaterThan(0);
        expect(p.x + LAYOUT.portraitSize / 2).toBeLessThan(L.base.width);
      }
      for (let pos = 0; pos < SPOT_COUNT; pos++) {
        for (const hands of [1, 2]) {
          for (let hand = 0; hand < hands; hand++) {
            // Six cards in a hand still fit.
            const c = handCardPlacement(L, pos, hand, hands, 5);
            expect(c.x - (CARD_W * c.scale) / 2).toBeGreaterThan(0);
            expect(c.x + (CARD_W * c.scale) / 2).toBeLessThan(L.base.width);
            expect(c.y - (CARD_H * c.scale) / 2).toBeGreaterThan(L.dealer.y);
            const b = handBadgeSpot(L, pos, hand, hands);
            if (badgeSide(L, pos) === 'left') expect(b.x - WIDEST_BADGE).toBeGreaterThan(0);
            else expect(b.x + WIDEST_BADGE).toBeLessThan(L.base.width);
          }
        }
      }
    });

    it(`keeps the dealer clear of the shoe, the tray, and the score panel (${w}×${h})`, () => {
      const right = dealerCardPlacement(L, 6, 7);
      expect(right.x + (CARD_W * BLACKJACK_LAYOUT.dealerScale) / 2).toBeLessThan(L.base.scorePanel.x);
      const two = dealerCardPlacement(L, 1, 2);
      expect(two.x + (CARD_W * BLACKJACK_LAYOUT.dealerScale) / 2).toBeLessThan(L.shoe.x - 75);
    });

    it(`keeps the spots apart (${w}×${h})`, () => {
      for (let a = 0; a < SPOT_COUNT; a++)
        for (let b = a + 1; b < SPOT_COUNT; b++)
          expect(Math.hypot(L.spots[a]!.x - L.spots[b]!.x, L.spots[a]!.y - L.spots[b]!.y)).toBeGreaterThan(
            2 * BLACKJACK_LAYOUT.spotRadius + 150,
          );
    });
  }
});
