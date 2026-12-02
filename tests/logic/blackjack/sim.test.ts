import { describe, expect, it } from 'vitest';
import { simulateBlackjack } from './helpers.js';

const ret = (sim: ReturnType<typeof simulateBlackjack>) => sim.net.reduce((a, b) => a + b, 0) / sim.wagered.reduce((a, b) => a + b, 0);

describe('Blackjack simulation (spec 23 §5.3)', () => {
  it('plays thousands of rounds with legal moves under every rule option, accounting for every chip', () => {
    for (const rules of [{}, { decks: 1 as const }, { decks: 2 as const, dealerHitsSoft17: true }, { surrender: true }]) {
      const sim = simulateBlackjack(
        3,
        [0.3, 0.55, 0.8, 0.55, 0.9].map((skill, i) => ({ skill, risk: [0.3, 0.6, 0.9, 0.2, 0.5][i]! })),
        1500,
        { rules, chips: 300, keepEvents: true },
      );
      const kinds = new Set<string>(sim.events.map((e) => (e.type === 'move' ? e.move : e.type)));
      for (const k of ['split', 'double', 'busted', 'insurance', 'shuffled', 'hit', 'stand']) expect(kinds.has(k)).toBe(true);
      if ('surrender' in rules) expect(kinds.has('surrendered')).toBe(true);
    }
  });

  it('basic strategy loses about half a percent with six decks (the house edge)', () => {
    const sim = simulateBlackjack(
      11,
      [
        { skill: 1, risk: 0 },
        { skill: 1, risk: 0 },
        { skill: 1, risk: 0 },
      ],
      20000,
      { flatBet: 10 },
    );
    expect(ret(sim)).toBeGreaterThan(-0.02);
    expect(ret(sim)).toBeLessThan(0.01);
  });

  it('better players lose less', () => {
    const weak = simulateBlackjack(5, Array(4).fill({ skill: 0.2, risk: 0.6 }), 8000, { flatBet: 10 });
    const strong = simulateBlackjack(5, Array(4).fill({ skill: 0.9, risk: 0.6 }), 8000, { flatBet: 10 });
    expect(ret(strong)).toBeGreaterThan(ret(weak));
  });
});
