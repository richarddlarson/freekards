/**
 * KardCoins for solitaire (spec 20 §9, spec 15 §3). Solitaire has no difficulty setting: each
 * variant pays by how hard it is to win. A game that isn't won pays a share of the win for the
 * cards cleared, so dealing and giving up at once earns nothing.
 */
import type { SolitaireVariant } from './types.js';

/** KardCoins for a win, by variant. */
export const SOLITAIRE_WIN_COINS: Readonly<Record<SolitaireVariant, number>> = {
  'klondike-1': 60,
  'klondike-3': 100,
  freecell: 50,
  'spider-1': 40,
  'spider-2': 90,
  'spider-4': 150,
  pyramid: 60,
  golf: 100,
};

/** A game not won pays this share of the win, scaled by the fraction of cards cleared. */
export const GOOD_TRY_SHARE = 0.25;

export interface SolitairePayout {
  won: boolean;
  winCoins: number;
  /** Cards cleared and cards to clear. */
  done: number;
  total: number;
  /** The KardCoins paid. */
  coins: number;
}

export function solitairePayout(variant: SolitaireVariant, won: boolean, done: number, total: number): SolitairePayout {
  const winCoins = SOLITAIRE_WIN_COINS[variant];
  const coins = won ? winCoins : Math.round(winCoins * GOOD_TRY_SHARE * (total > 0 ? Math.min(1, done / total) : 0));
  return { won, winCoins, done, total, coins };
}
