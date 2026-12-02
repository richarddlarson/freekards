/**
 * Poker chips and KardCoins (spec 15 §6.3, spec 19 §3.2): buying in, more chips, saving the table
 * after every hand, cashing out, and returning chips from a game that was never finished, over the
 * shared table bank (table-bank.ts). Poker never creates or destroys coins at the table.
 * Engine-neutral and pure.
 */
import { STAKES, type Stakes, type StakesId } from '../poker/betting.js';
import type { PokerStats, Profile } from '../profile/profile.js';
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

export const POKER_GAME_NAME = 'Five-Card Draw';
const POKER: TableGame<StakesId> = { key: 'pokerTable', name: POKER_GAME_NAME, stakes: (id) => STAKES[id] };

/** Chips someone with this balance sits down with: the buy-in, or all of it if less but at least the minimum. */
export const buyInAmount = (balance: number, stakes: Stakes): number | null => tableBuyIn(balance, stakes);

/** The player and the chosen regulars sit down (regulars short of the minimum are left out). Throws if the player can't afford it. */
export const sitDown = (p: Profile, stakesId: StakesId, regularIds: readonly string[], now: string): Profile =>
  tableSitDown(p, POKER, stakesId, regularIds, now);

/** A regular takes an empty seat mid-session. Returns null if they can't afford it. */
export const seatRegular = (p: Profile, id: string) => tableSeatRegular(p, POKER, id);

/** A regular leaves mid-session: their chips go back to their balance. */
export const regularLeaves = (p: Profile, id: string): Profile => tableRegularLeaves(p, POKER, id);

/** The player buys more chips (after running out). Returns null if the balance is below the minimum. */
export const rebuy = (p: Profile, now: string) => tableRebuy(p, POKER, now);

/** Save everyone's chips after a hand, so nothing is lost if the app closes. */
export const saveTable = (p: Profile, you: number, regulars: Record<string, number>): Profile => tableSave(p, POKER, you, regulars);

/** What the table reports about a session when the player leaves (spec 15 §2). */
export interface PokerSession {
  /** Chips brought to the table (buy-in plus any more chips). */
  broughtIn: number;
  handsPlayed: number;
  handsWon: number;
  biggestPot: number | null;
  bestHand: { score: number; name: string } | null;
  /** Every regular who sat at the table during the session. */
  regularIds: readonly string[];
}

/**
 * The player leaves: everyone's chips go back to their balances, the statistics are updated, and the
 * regulars who weren't at the table play a background round (spec 15 §6.2).
 */
export function cashOut(
  p: Profile,
  session: PokerSession,
  roster: readonly Regular[],
  now: string,
): { profile: Profile; net: number; cashed: number } {
  const back = tableHandBack(p, POKER, 'cashed out', now);
  const cashed = back.cashed;
  const net = cashed - session.broughtIn;
  let q = back.profile;
  const s = q.stats.fiveCardDraw;
  const better = (a: number | null, b: number | null) => (a === null ? b : b === null ? a : Math.max(a, b));
  const stats: PokerStats = {
    sessions: s.sessions + 1,
    handsPlayed: s.handsPlayed + session.handsPlayed,
    handsWon: s.handsWon + session.handsWon,
    biggestPot: better(s.biggestPot, session.biggestPot),
    bestHand:
      !s.bestHand || (session.bestHand && session.bestHand.score > s.bestHand.score) ? (session.bestHand ?? s.bestHand) : s.bestHand,
    netCoins: s.netCoins + net,
    bestSession: better(s.bestSession, net),
  };
  q = { ...q, stats: { ...q.stats, fiveCardDraw: stats } };
  q = afterGame(
    q,
    roster,
    session.regularIds.map((id) => ({ id, amount: 0 })),
  );
  return { profile: q, net, cashed };
}

/** Chips left at a table when the app closed mid-session go back to everyone's balance (spec 15 §6.3). */
export const recoverTable = (p: Profile, now: string): Profile =>
  tableHandBack(p, POKER, 'chips returned from an unfinished game', now).profile;
