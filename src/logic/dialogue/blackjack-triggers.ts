/**
 * Maps blackjack events to dialogue candidates (spec 08 §Blackjack triggers). Engine-neutral.
 * Perspective is relative to each computer seat: `self`, or `human` (seat 0). Running out of chips and
 * sitting down use the poker triggers (`poker.busted`, `poker.sit_down`), whose lines are about chips.
 */
import type { BjEvent } from '../blackjack/engine.js';
import type { DialogueCandidate } from './types.js';

export const BLACKJACK_TRIGGER_WEIGHTS: Readonly<Record<string, number>> = {
  'blackjack.natural': 0.8,
  'blackjack.bust': 0.5,
  'blackjack.double_won': 0.6,
  'blackjack.brave_hit': 0.6,
  'blackjack.split': 0.3,
  'blackjack.insurance': 0.4,
  'blackjack.dealer_bust': 0.5,
  'blackjack.dealer_blackjack': 0.8,
};

/** Every blackjack trigger a character file may use (validated by tests). */
export const BLACKJACK_TRIGGERS: readonly string[] = [
  'blackjack.natural.self',
  'blackjack.natural.human',
  'blackjack.bust.self',
  'blackjack.bust.human',
  'blackjack.double_won.self',
  'blackjack.double_won.human',
  'blackjack.brave_hit.self',
  'blackjack.brave_hit.human',
  'blackjack.split.self',
  'blackjack.insurance.self',
  'blackjack.dealer_bust',
  'blackjack.dealer_blackjack',
];

/** A hit from this hard total or more that doesn't bust is a brave hit… */
export const BRAVE_HIT_FROM = 15;

export interface BlackjackTalkContext {
  /** Seats with a computer player sitting in them. */
  computerSeats: readonly number[];
}

function forSubject(base: string, subject: number, ctx: BlackjackTalkContext): DialogueCandidate[] {
  const weight = BLACKJACK_TRIGGER_WEIGHTS[base]!;
  const out: DialogueCandidate[] = [];
  for (const s of ctx.computerSeats) {
    if (s === subject) out.push({ seat: s, trigger: `${base}.self`, weight });
    else if (subject === 0) out.push({ seat: s, trigger: `${base}.human`, weight });
  }
  return out;
}

const selfOnly = (base: string, seat: number, ctx: BlackjackTalkContext): DialogueCandidate[] =>
  ctx.computerSeats.includes(seat) ? [{ seat, trigger: `${base}.self`, weight: BLACKJACK_TRIGGER_WEIGHTS[base]! }] : [];

const everyone = (base: string, ctx: BlackjackTalkContext): DialogueCandidate[] =>
  ctx.computerSeats.map((seat) => ({ seat, trigger: base, weight: BLACKJACK_TRIGGER_WEIGHTS[base]! }));

export function blackjackCandidates(events: readonly BjEvent[], ctx: BlackjackTalkContext): DialogueCandidate[] {
  const out: DialogueCandidate[] = [];
  for (const e of events) {
    switch (e.type) {
      case 'move':
        // …and lands on 19 to 21.
        if (e.move === 'hit' && e.before >= BRAVE_HIT_FROM && e.total >= 19 && e.total <= 21)
          out.push(...forSubject('blackjack.brave_hit', e.seat, ctx));
        break;
      case 'busted':
        out.push(...forSubject('blackjack.bust', e.seat, ctx));
        break;
      case 'split':
        out.push(...selfOnly('blackjack.split', e.seat, ctx));
        break;
      case 'insurance':
        if (e.amount > 0) out.push(...selfOnly('blackjack.insurance', e.seat, ctx));
        break;
      case 'dealer_done':
        if (e.bust) out.push(...everyone('blackjack.dealer_bust', ctx));
        if (e.blackjack) out.push(...everyone('blackjack.dealer_blackjack', ctx));
        break;
      case 'settled':
        if (e.outcome === 'blackjack') out.push(...forSubject('blackjack.natural', e.seat, ctx));
        if (e.doubled && e.outcome === 'win') out.push(...forSubject('blackjack.double_won', e.seat, ctx));
        break;
      default:
        break;
    }
  }
  return out;
}
