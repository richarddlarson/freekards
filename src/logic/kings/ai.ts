/**
 * Kings Corners computer player (spec 21 §5). Sees only its own hand and the table (the piles are
 * face up; other hands are only counted). It returns one action at a time; the table asks again
 * after each one until the turn is finished.
 */
import type { Card } from '../core/cards.js';
import { Rng } from '../core/rng.js';
import type { AiProfile } from '../core/skill.js';
import { finishAction, fits, isCorner, isKing, kingsRank, legalMoves, legalPlays, mayEndWithoutDrawing, mustDrawFirst } from './engine.js';
import type { KingsAction, KingsState, PileIndex, Player } from './types.js';

export const KINGS_AI_TUNING = {
  /** Chance to overlook a possible pile move this turn, × (1 − skill). */
  overlookMove: 0.5,
  /** With Playable cards: Optional, chance to overlook a possible card play this turn, × (1 − skill). */
  overlookPlay: 0.2,
  /** When the draw is optional (it played a card, D-138), chance to draw anyway, × (1 − skill). */
  drawAnyway: 0.3,
};

export interface KingsAi {
  /** The next action for `player`, whose turn it is (never `deal` or `continue`). */
  nextAction(state: KingsState, player: Player): KingsAction;
}

/** How many of `hand`'s cards could follow `card` down in a chain (the next lower card of the other color, and so on). */
export function chainBelow(card: Card, hand: readonly Card[]): number {
  let n = 0;
  let top = card;
  const left = hand.filter((c) => c !== card);
  for (;;) {
    const next = left.find((c) => fits(top, c));
    if (!next) return n;
    n++;
    top = next;
    left.splice(left.indexOf(next), 1);
  }
}

export function createKingsAi(profile: AiProfile, seed: number): KingsAi {
  const rng = new Rng(seed);
  let turnKey = -1;
  const overlooked = new Map<string, boolean>();
  let sharp = true;

  /** Whether this option is overlooked this turn (decided once per option per turn). */
  const missed = (key: string, chance: number): boolean => {
    let m = overlooked.get(key);
    if (m === undefined) {
      m = rng.next() < chance;
      overlooked.set(key, m);
    }
    return m;
  };

  return {
    nextAction(s, player) {
      if (mustDrawFirst(s)) return { type: 'draw', player };
      const key = s.handNumber * 100000 + s.turnNumber;
      if (key !== turnKey) {
        turnKey = key;
        overlooked.clear();
        sharp = rng.next() < profile.skill;
      }
      const hand = s.hands[player]!;
      const plays = legalPlays(s, player);
      const weak = 1 - profile.skill;

      // 1. A King into an empty corner.
      const king = plays.find((x) => isKing(x.card) && isCorner(x.pile));
      if (king) return { type: 'play', player, ...king };

      // 2. Pile moves: each one frees a foundation space for a card from the hand.
      const moves = legalMoves(s, player).filter((m) => !missed(`m${m.from}${m.to}`, KINGS_AI_TUNING.overlookMove * weak));
      // Onto a corner first (a corner pile can never move again), then the longest pile.
      moves.sort((a, b) => Number(isCorner(b.to)) - Number(isCorner(a.to)) || s.piles[b.from]!.length - s.piles[a.from]!.length);
      if (moves[0]) return { type: 'move', player, ...moves[0] };

      // 3. Build onto a pile, preferring a card that the hand can keep building on.
      const canSkip = !s.mustPlay;
      const builds = plays.filter(
        (x) => s.piles[x.pile]!.length > 0 && !(canSkip && missed(`b${x.card}${x.pile}`, KINGS_AI_TUNING.overlookPlay * weak)),
      );
      if (builds.length > 0) {
        const score = (x: { card: Card; pile: PileIndex }) => chainBelow(x.card, hand) * 2 + (isCorner(x.pile) ? 0.5 : 0);
        builds.sort((a, b) => score(b) - score(a));
        return { type: 'play', player, ...builds[0]! };
      }

      // 4. Fill an empty foundation space: the card with the longest chain below it, then the highest.
      const spaces = plays.filter((x) => s.piles[x.pile]!.length === 0 && !isCorner(x.pile));
      if (spaces.length > 0) {
        const space = spaces[0]!.pile;
        const cards = [...new Set(spaces.filter((x) => x.pile === space).map((x) => x.card))];
        let card: Card;
        if (sharp) {
          const score = (c: Card) => chainBelow(c, hand) * 20 + kingsRank(c) - (isKing(c) ? 30 : 0);
          card = cards.sort((a, b) => score(b) - score(a))[0]!;
        } else {
          card = rng.pick(cards);
        }
        return { type: 'play', player, card, pile: space };
      }

      // Nothing left to do (or nothing the player noticed): finish the turn. A drawn card is one more
      // to get rid of, so skip an optional draw, though a weaker player sometimes draws anyway.
      if (mayEndWithoutDrawing(s) && !missed('skip-draw', KINGS_AI_TUNING.drawAnyway * weak)) return { type: 'end_turn', player };
      return { type: finishAction(s), player };
    },
  };
}
