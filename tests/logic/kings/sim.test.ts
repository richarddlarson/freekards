import { describe, expect, it } from 'vitest';
import { kings } from '../../../src/logic/index.js';

type Opts = { players: number; draw?: kings.DrawTiming; mustPlay?: boolean; targetScore?: number | null };

/** One AI-only game; checks that all 52 cards are always somewhere, exactly once. */
export function simulateKings(seed: number, skills: readonly number[], o: Opts) {
  let state = kings.createKingsGame({ seed, ...o });
  const ais = skills.map((skill, i) => kings.createKingsAi({ skill, risk: 0.3 }, seed * 31 + i + 1));
  const events: kings.KingsEvent[] = [];
  let turns = 0;
  const step = (a: kings.KingsAction) => {
    const r = kings.applyKingsAction(state, a);
    state = r.state;
    events.push(...r.events);
    if (r.events.some((e) => e.type === 'turn_ended')) turns++;
  };
  for (let n = 0; state.phase !== 'game_over'; n++) {
    if (n > 50000) throw new Error(`Game did not finish (seed ${seed})`);
    if (state.phase === 'deal') step({ type: 'deal' });
    else if (state.phase === 'hand_over') step({ type: 'continue' });
    else {
      step(ais[state.turn]!.nextAction(state, state.turn));
      const all = [...state.stock, ...state.hands.flat(), ...state.piles.flat()];
      expect(new Set(all).size).toBe(52);
      expect(all).toHaveLength(52);
    }
  }
  return { state, events, turns };
}

describe('AI-only Kings Corners games', () => {
  it('finish with legal moves and consistent scoring, for every player count and option (240 games)', { timeout: 60000 }, () => {
    let seed = 1;
    for (const players of [2, 3, 4]) {
      for (const draw of ['end', 'start'] as const) {
        for (const mustPlay of [false, true]) {
          for (let k = 0; k < 20; k++, seed++) {
            const skills = Array.from({ length: players }, (_, i) => [0.3, 0.55, 0.8][(seed + i) % 3]!);
            const { state, events } = simulateKings(seed, skills, { players, draw, mustPlay, targetScore: k % 4 === 3 ? null : 25 });
            const totals = Array.from({ length: players }, () => 0);
            for (const e of events) {
              if (e.type !== 'hand_scored') continue;
              const h = e.result;
              h.points.forEach((p, i) => (totals[i]! += p));
              h.cardsLeft.forEach((cards, i) => expect(kings.handPenalty(cards)).toBe(h.points[i]));
              if (h.endedBy === 'out') expect(h.points[h.outPlayer!]).toBe(0);
            }
            expect(state.scores).toEqual(totals);
            const r = state.result!;
            const best = Math.min(...state.scores);
            expect(r.winners.every((w) => state.scores[w] === best)).toBe(true);
            if (state.targetScore === null) expect(state.handNumber).toBe(1);
            else expect(Math.max(...state.scores)).toBeGreaterThanOrEqual(25);
          }
        }
      }
    }
  });

  it('a strong player beats a weak one more often than not (2 players, 300 games)', { timeout: 60000 }, () => {
    let strong = 0;
    for (let seed = 1; seed <= 300; seed++) {
      // Alternate seats so neither gets the first turn every time.
      const strongSeat = seed % 2;
      const skills = strongSeat === 0 ? [0.95, 0.1] : [0.1, 0.95];
      const { state } = simulateKings(seed, skills, { players: 2, targetScore: 25 });
      if (state.result!.winners.includes(strongSeat)) strong++;
    }
    expect(strong / 300).toBeGreaterThan(0.55);
  });
});
