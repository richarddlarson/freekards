export * from './types.js';
export * from './director.js';
export * from './hearts-triggers.js';
export * from './spades-triggers.js';
export * from './rummy-triggers.js';
export * from './poker-triggers.js';
export * from './solitaire-triggers.js';
export * from './kings-triggers.js';
export * from './blackjack-triggers.js';
export * from './faces.js';
import { KNOWN_TRIGGERS } from './hearts-triggers.js';
import { SPADES_TRIGGERS } from './spades-triggers.js';
import { RUMMY_TRIGGERS } from './rummy-triggers.js';
import { POKER_TRIGGERS } from './poker-triggers.js';
import { SOLITAIRE_TRIGGERS } from './solitaire-triggers.js';
import { KINGS_TRIGGERS } from './kings-triggers.js';
import { BLACKJACK_TRIGGERS } from './blackjack-triggers.js';

/** Every trigger a character file may use, across all games (validated by tests). */
export const ALL_TRIGGERS: readonly string[] = [
  ...KNOWN_TRIGGERS,
  ...SPADES_TRIGGERS,
  ...RUMMY_TRIGGERS,
  ...POKER_TRIGGERS,
  ...SOLITAIRE_TRIGGERS,
  ...KINGS_TRIGGERS,
  ...BLACKJACK_TRIGGERS,
];
