import { describe, expect, it } from 'vitest';
import type { Card } from '../../../src/logic/core/cards.js';
import { arrangeHand, moveCard, nearestSlot, sameOrder } from '../../../src/logic/core/hand-order.js';

describe('hand order (D-142)', () => {
  const sorted: Card[] = ['3H', 'TH', '5S', 'QS', '4D', 'JD', '2C', '9C'];

  it('uses the automatic order until the player moves a card', () => {
    expect(arrangeHand(sorted, null)).toEqual(sorted);
  });

  it('keeps the player’s order and drops cards that left the hand', () => {
    const custom: Card[] = ['9C', '2C', 'AS', '3H', 'TH', '5S', 'QS', '4D', 'JD'];
    expect(arrangeHand(sorted, custom)).toEqual(['9C', '2C', '3H', 'TH', '5S', 'QS', '4D', 'JD']);
  });

  it('puts a new card after the card it follows in the automatic order', () => {
    // The player moved the clubs to the front; the 7♣ arrives and joins them after the 2♣.
    const custom: Card[] = ['2C', '9C', '3H', 'TH', '5S', 'QS', '4D', 'JD'];
    const now: Card[] = ['3H', 'TH', '5S', 'QS', '4D', 'JD', '2C', '7C', '9C'];
    expect(arrangeHand(now, custom)).toEqual(['2C', '7C', '9C', '3H', 'TH', '5S', 'QS', '4D', 'JD']);
  });

  it('puts a new card first when nothing comes before it in the automatic order', () => {
    const custom: Card[] = ['TH', '3H'];
    expect(arrangeHand(['2H', '3H', 'TH'], custom)).toEqual(['2H', 'TH', '3H']);
  });

  it('places several new cards in their automatic order, each after its predecessor', () => {
    const custom: Card[] = ['QS', '5S'];
    const now: Card[] = ['2H', '3H', '5S', 'QS', '4D'];
    // 2♥ and 3♥ have nothing placed before them: they lead, in order. 4♦ follows Q♠.
    expect(arrangeHand(now, custom)).toEqual(['2H', '3H', 'QS', '4D', '5S']);
  });

  it('moves a card to a new index, clamped to the hand', () => {
    expect(moveCard(['A', 'B', 'C', 'D'] as unknown as Card[], 'A' as Card, 2)).toEqual(['B', 'C', 'A', 'D']);
    expect(moveCard(['A', 'B', 'C'] as unknown as Card[], 'C' as Card, 0)).toEqual(['C', 'A', 'B']);
    expect(moveCard(['A', 'B', 'C'] as unknown as Card[], 'A' as Card, 99)).toEqual(['B', 'C', 'A']);
    expect(moveCard(['A', 'B'] as unknown as Card[], 'Z' as Card, 0)).toEqual(['A', 'B']);
  });

  it('finds the nearest slot to a drop point', () => {
    const xs = [100, 160, 220, 280];
    expect(nearestSlot(xs, 0)).toBe(0);
    expect(nearestSlot(xs, 185)).toBe(1);
    expect(nearestSlot(xs, 195)).toBe(2);
    expect(nearestSlot(xs, 999)).toBe(3);
  });

  it('compares orders', () => {
    expect(sameOrder(['2C', '3C'], ['2C', '3C'])).toBe(true);
    expect(sameOrder(['2C', '3C'], ['3C', '2C'])).toBe(false);
    expect(sameOrder(['2C'], ['2C', '3C'])).toBe(false);
  });
});
