/**
 * Blackjack chips and KardCoins (spec 15 §6.3, spec 23 §2): sitting down, more chips, saving the
 * table after every round, cashing out, and returning chips from a game that was never finished, over
 * the shared table bank (table-bank.ts). Unlike poker, the table wins from and loses to the house.
 * Engine-neutral and pure.
 */
import { BLACKJACK_STAKES, type BlackjackStakes, type BlackjackStakesId } from '../blackjack/rules.js';
import type { BlackjackStats, Profile } from '../profile/profile.js';
import { afterGame, type Regular } from './economy.js';
import {
  tableBuyIn,
  tableHandBack,
  tableRebuy,
  tableRegularLeaves,
  tableSave,
  tableSeatRegular,
  tableSitDown,
  type TableGame,
} from './table-bank.js';

export const BLACKJACK_GAME_NAME = 'Blackjack';
const BLACKJACK: TableGame<BlackjackStakesId> = { key: 'blackjackTable', name: BLACKJACK_GAME_NAME, stakes: (id) => BLACKJACK_STAKES[id] };

/** Chips someone with this balance sits down with: the buy-in, or all of it if less but at least the minimum. */
export const blackjackBuyIn = (balance: number, stakes: BlackjackStakes): number | null => tableBuyIn(balance, stakes);

/** The player and the chosen regulars sit down (regulars short of the minimum are left out). Throws if the player can't afford it. */
export const blackjackSitDown = (p: Profile, stakesId: BlackjackStakesId, regularIds: readonly string[], now: string): Profile =>
  tableSitDown(p, BLACKJACK, stakesId, regularIds, now);

/** A regular takes an empty seat, or tops up after running short. Returns null if they can't afford it. */
export const blackjackSeatRegular = (p: Profile, id: string) => tableSeatRegular(p, BLACKJACK, id);

/** A regular leaves mid-session: their chips go back to their balance. */
export const blackjackRegularLeaves = (p: Profile, id: string): Profile => tableRegularLeaves(p, BLACKJACK, id);

/** The player buys more chips. Returns null if the balance is below the minimum. */
export const blackjackRebuy = (p: Profile, now: string) => tableRebuy(p, BLACKJACK, now);

/** Save everyone's chips after a round, so nothing is lost if the app closes. */
export const blackjackSaveTable = (p: Profile, you: number, regulars: Record<string, number>): Profile =>
  tableSave(p, BLACKJACK, you, regulars);

/** What the table reports about a session when the player leaves (spec 15 §2). */
export interface BlackjackSession {
  /** Chips brought to the table (buy-in plus any more chips). */
  broughtIn: number;
  roundsPlayed: number;
  roundsWon: number;
  blackjacks: number;
  biggestWin: number | null;
  /** Every regular who sat at the table during the session. */
  regularIds: readonly string[];
}

/**
 * The player leaves: everyone's chips go back to their balances, the statistics are updated, and the
 * regulars who weren't at the table play a background round (spec 15 §6.2).
 */
export function blackjackCashOut(
  p: Profile,
  session: BlackjackSession,
  roster: readonly Regular[],
  now: string,
): { profile: Profile; net: number; cashed: number } {
  const back = tableHandBack(p, BLACKJACK, 'cashed out', now);
  const cashed = back.cashed;
  const net = cashed - session.broughtIn;
  let q = back.profile;
  const s = q.stats.blackjack;
  const better = (a: number | null, b: number | null) => (a === null ? b : b === null ? a : Math.max(a, b));
  const stats: BlackjackStats = {
    sessions: s.sessions + 1,
    roundsPlayed: s.roundsPlayed + session.roundsPlayed,
    roundsWon: s.roundsWon + session.roundsWon,
    blackjacks: s.blackjacks + session.blackjacks,
    biggestWin: better(s.biggestWin, session.biggestWin),
    netCoins: s.netCoins + net,
    bestSession: better(s.bestSession, net),
  };
  q = { ...q, stats: { ...q.stats, blackjack: stats } };
  q = afterGame(
    q,
    roster,
    session.regularIds.map((id) => ({ id, amount: 0 })),
  );
  return { profile: q, net, cashed };
}

/** Chips left at a blackjack table when the app closed mid-session go back to everyone's balance (spec 15 §6.3). */
export const blackjackRecoverTable = (p: Profile, now: string): Profile =>
  tableHandBack(p, BLACKJACK, 'chips returned from an unfinished game', now).profile;
