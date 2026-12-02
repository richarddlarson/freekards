/**
 * Maps Kings Corners events to dialogue candidates (spec 08 §Kings Corners triggers). Engine-neutral.
 * Perspective is relative to each computer seat, as in Hearts: `self`, `human` (player 0), or
 * `other` (another computer player). Dialogue seats are the game's players (seat 0 is the human).
 */
import type { KingsEvent } from '../kings/types.js';
import { TRIGGER_WEIGHTS } from './hearts-triggers.js';
import type { DialogueCandidate } from './types.js';

export const KINGS_TRIGGER_WEIGHTS: Readonly<Record<string, number>> = {
  'kings.corner': 0.3,
  'kings.big_turn': 0.5,
  'kings.last_card': 0.6,
  'kings.went_out': 0.9,
  'kings.stuck_king': 0.7,
  'kings.blocked': 0.6,
};

/** Every Kings Corners trigger a character file may use (validated by tests). */
export const KINGS_TRIGGERS: readonly string[] = [
  'kings.corner.self',
  'kings.corner.human',
  'kings.big_turn.self',
  'kings.big_turn.human',
  'kings.last_card.self',
  'kings.last_card.human',
  'kings.went_out.self',
  'kings.went_out.human',
  'kings.went_out.other',
  'kings.stuck_king.self',
  'kings.stuck_king.human',
  'kings.blocked',
];

/** A turn in which a player plays at least this many cards from their hand is a big turn. */
export const BIG_TURN_CARDS = 4;

const weight = (base: string): number => KINGS_TRIGGER_WEIGHTS[base] ?? TRIGGER_WEIGHTS[base]!;

/** Every computer seat reacts: `self` for the subject, `human` when the subject is the player, `other` (if allowed) otherwise. */
function forSubject(base: string, subject: number, seats: readonly number[], other: boolean): DialogueCandidate[] {
  const out: DialogueCandidate[] = [];
  for (const s of seats) {
    if (s === subject) out.push({ seat: s, trigger: `${base}.self`, weight: weight(base) });
    else if (subject === 0) out.push({ seat: s, trigger: `${base}.human`, weight: weight(base) });
    else if (other) out.push({ seat: s, trigger: `${base}.other`, weight: weight(base) });
  }
  return out;
}

/** Candidates for the events of one action. `computerSeats`: the players 1 … n − 1. */
export function kingsCandidates(events: readonly KingsEvent[], computerSeats: readonly number[]): DialogueCandidate[] {
  const out: DialogueCandidate[] = [];
  const handOver = events.some((e) => e.type === 'hand_scored');
  for (const e of events) {
    switch (e.type) {
      case 'played':
        if (e.kind === 'corner') out.push(...forSubject('kings.corner', e.player!, computerSeats, false));
        if (e.left === 1) out.push(...forSubject('kings.last_card', e.player!, computerSeats, false));
        break;
      case 'turn_ended':
        if (e.played >= BIG_TURN_CARDS && !handOver) out.push(...forSubject('kings.big_turn', e.player!, computerSeats, false));
        break;
      case 'went_out':
        out.push(...forSubject('kings.went_out', e.player!, computerSeats, true));
        break;
      case 'hand_blocked':
        for (const s of computerSeats) out.push({ seat: s, trigger: 'kings.blocked', weight: weight('kings.blocked') });
        break;
      case 'hand_scored': {
        const r = e.result;
        r.cardsLeft.forEach((cards, p) => {
          if (cards.some((c) => c[0] === 'K')) out.push(...forSubject('kings.stuck_king', p, computerSeats, false));
        });
        // The shared hand triggers: the player who went out did best; the unique highest penalty did worst.
        if (r.outPlayer !== null) out.push(...forSubject('hand.good', r.outPlayer, computerSeats, false));
        const worst = Math.max(...r.points);
        const losers = r.points.flatMap((x, i) => (x === worst ? [i] : []));
        if (worst > 0 && losers.length === 1) out.push(...forSubject('hand.bad', losers[0]!, computerSeats, false));
        break;
      }
      case 'game_won':
        out.push(...forSubject('game.won', e.player!, computerSeats, true));
        break;
      default:
        break;
    }
  }
  return out;
}
