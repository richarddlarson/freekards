import {
  actingSeat,
  applyBlackjackAction,
  BLACKJACK_STAKES,
  canBet,
  createBlackjackGame,
  createBlackjackAi,
  DEFAULT_BLACKJACK_RULES,
  type BjEvent,
  type BjState,
  type BlackjackRules,
} from '../../../src/logic/blackjack/index.js';

export interface BlackjackSim {
  state: BjState;
  rounds: number;
  /** Chips won (+) or lost (−) by each seat, and the total bet by each (first bets only). */
  net: number[];
  wagered: number[];
  events: BjEvent[];
}

/**
 * Computer players play `rounds` rounds of blackjack, each with `chips` (topped up when they can't
 * bet, so every seat plays every round). With `flatBet`, every seat bets that each round.
 */
export function simulateBlackjack(
  seed: number,
  profiles: { skill: number; risk: number }[],
  rounds: number,
  opts: { rules?: Partial<BlackjackRules>; flatBet?: number; chips?: number; keepEvents?: boolean } = {},
): BlackjackSim {
  const stakes = BLACKJACK_STAKES.medium;
  const chips = opts.chips ?? 100000;
  let state = createBlackjackGame({
    seed,
    rules: { ...DEFAULT_BLACKJACK_RULES, ...opts.rules },
    stakes,
    chips: profiles.map(() => chips),
    order: profiles.map((_, i) => i),
  });
  const ais = profiles.map((p, i) => createBlackjackAi(p, seed * 31 + i + 1));
  const net = profiles.map(() => 0);
  const wagered = profiles.map(() => 0);
  const events: BjEvent[] = [];
  const step = (a: Parameters<typeof applyBlackjackAction>[1]) => {
    const r = applyBlackjackAction(state, a);
    state = r.state;
    if (opts.keepEvents) events.push(...r.events);
    return r.events;
  };
  for (let round = 0; round < rounds; round++) {
    profiles.forEach((_, seat) => {
      if (!canBet(state, seat)) state = { ...state, chips: state.chips.map((c, i) => (i === seat ? c + chips : c)) };
      const amount = opts.flatBet ?? ais[seat]!.chooseBet(state, seat);
      wagered[seat]! += amount;
      step({ type: 'bet', seat, amount });
    });
    const before = state.chips.map((c, i) => c + state.bets[i]!);
    step({ type: 'deal' });
    for (let n = 0; state.phase !== 'betting'; n++) {
      if (n > 100) throw new Error(`round did not finish (seed ${seed})`);
      const seat = actingSeat(state)!;
      if (state.phase === 'insurance') step({ type: 'insurance', seat, take: ais[seat]!.wantsInsurance(state, seat) });
      else step({ type: ais[seat]!.chooseMove(state, seat), seat });
    }
    state.lastRound!.net.forEach((x, i) => {
      net[i]! += x;
      if (state.chips[i] !== before[i]! + x) throw new Error(`chips don't match the round's result (seed ${seed})`);
    });
  }
  return { state, rounds, net, wagered, events };
}
