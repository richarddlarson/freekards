/**
 * Solitaire commentator (spec 08 §Solitaire triggers, spec 20 §10). One character watches from
 * dialogue seat 1 and reacts to the player's game; nobody else is at the table. Engine-neutral.
 */
import type { SolitaireEvent } from '../solitaire/types.js';
import type { DialogueCandidate } from './types.js';

export const SOLITAIRE_TRIGGER_WEIGHTS: Readonly<Record<string, number>> = {
  'solitaire.start': 0.8,
  'solitaire.milestone': 0.5,
  'solitaire.undo': 0.3,
  'solitaire.hint': 0.3,
  'solitaire.almost': 0.8,
  'solitaire.stuck': 1.0,
  'solitaire.won': 1.0,
  'solitaire.gave_up': 1.0,
};

/** Every solitaire trigger a character file may use (validated by tests). */
export const SOLITAIRE_TRIGGERS: readonly string[] = Object.keys(SOLITAIRE_TRIGGER_WEIGHTS);

/** Progress (cards cleared ÷ cards to clear) at which the commentator says the player is nearly there, once a game. */
export const ALMOST_THERE = 0.75;

const SPEAKER = 1;
export const solitaireCandidate = (trigger: keyof typeof SOLITAIRE_TRIGGER_WEIGHTS | string): DialogueCandidate[] => [
  { seat: SPEAKER, trigger, weight: SOLITAIRE_TRIGGER_WEIGHTS[trigger] ?? 0.5 },
];

/**
 * Candidates for the events of one move. `crossedAlmost` is true when this move took the progress
 * to ALMOST_THERE or beyond for the first time in the game. A win speaks through `solitaire.won`.
 */
export function solitaireCandidates(events: readonly SolitaireEvent[], crossedAlmost: boolean): DialogueCandidate[] {
  if (events.some((e) => e.type === 'won')) return solitaireCandidate('solitaire.won');
  if (crossedAlmost) return solitaireCandidate('solitaire.almost');
  if (events.some((e) => e.type === 'milestone')) return solitaireCandidate('solitaire.milestone');
  return [];
}
