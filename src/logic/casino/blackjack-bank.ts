/**
 * Blackjack chips and KardCoins (spec 15 §6.3, spec 23 §2): sitting down, more chips, saving the
 * table after every round, cashing out, and returning chips from a game that was never finished.
 * Like poker, everyone's chips come out of their balances when they sit down and go back when they
 * leave; unlike poker, the table wins from and loses to the house. Engine-neutral and pure.
 */
import { BLACKJACK_STAKES, type BlackjackStakes, type BlackjackStakesId } from '../blackjack/rules.js';
import { addCoins, WELCOME_COINS, type BlackjackStats, type Profile } from '../profile/profile.js';
import { afterGame, type Regular } from './economy.js';

export const BLACKJACK_GAME_NAME = 'Blackjack';
const STAKES_NAMES: Record<BlackjackStakesId, string> = { low: 'Low', medium: 'Medium', high: 'High' };

/** Chips someone with this balance sits down with: the buy-in, or all of it if less but at least the minimum. */
export function blackjackBuyIn(balance: number, stakes: BlackjackStakes): number | null {
  if (balance < stakes.minBuyIn) return null;
  return Math.min(balance, stakes.buyIn);
}

const balanceOf = (p: Profile, id: string): number => p.casino.regulars[id] ?? WELCOME_COINS;

/**
 * The player and the chosen regulars sit down. Regulars who can't afford the minimum are left out
 * (the caller picks someone else). Throws if the player can't afford the minimum.
 */
export function blackjackSitDown(p: Profile, stakesId: BlackjackStakesId, regularIds: readonly string[], now: string): Profile {
  const stakes = BLACKJACK_STAKES[stakesId];
  const you = blackjackBuyIn(p.coins, stakes);
  if (you === null) throw new RangeError('not enough KardCoins to sit down');
  const regulars = { ...p.casino.regulars };
  const atTable: Record<string, number> = {};
  for (const id of regularIds) {
    const amt = blackjackBuyIn(balanceOf(p, id), stakes);
    if (amt === null) continue;
    regulars[id] = balanceOf(p, id) - amt;
    atTable[id] = amt;
  }
  const q = addCoins(p, -you, `${BLACKJACK_GAME_NAME}: sat down (${STAKES_NAMES[stakesId]} stakes)`, now);
  return { ...q, casino: { ...q.casino, regulars, blackjackTable: { stakes: stakesId, you, regulars: atTable } } };
}

/** A regular takes an empty seat, or buys more chips after running out. Returns null if they can't afford it. */
export function blackjackSeatRegular(p: Profile, id: string): { profile: Profile; chips: number } | null {
  const t = p.casino.blackjackTable;
  if (!t) return null;
  const amt = blackjackBuyIn(balanceOf(p, id), BLACKJACK_STAKES[t.stakes]);
  if (amt === null) return null;
  const regulars = { ...p.casino.regulars, [id]: balanceOf(p, id) - amt };
  const chips = (t.regulars[id] ?? 0) + amt;
  return { profile: { ...p, casino: { ...p.casino, regulars, blackjackTable: { ...t, regulars: { ...t.regulars, [id]: chips } } } }, chips: amt };
}

/** A regular leaves mid-session: their chips go back to their balance. */
export function blackjackRegularLeaves(p: Profile, id: string): Profile {
  const t = p.casino.blackjackTable;
  if (!t || t.regulars[id] === undefined) return p;
  const { [id]: chips, ...rest } = t.regulars;
  const regulars = { ...p.casino.regulars, [id]: balanceOf(p, id) + chips! };
  return { ...p, casino: { ...p.casino, regulars, blackjackTable: { ...t, regulars: rest } } };
}

/** The player buys more chips. Returns null if the balance is below the minimum. */
export function blackjackRebuy(p: Profile, now: string): { profile: Profile; chips: number } | null {
  const t = p.casino.blackjackTable;
  if (!t) return null;
  const amt = blackjackBuyIn(p.coins, BLACKJACK_STAKES[t.stakes]);
  if (amt === null) return null;
  const q = addCoins(p, -amt, `${BLACKJACK_GAME_NAME}: more chips`, now);
  return { profile: { ...q, casino: { ...q.casino, blackjackTable: { ...t, you: t.you + amt } } }, chips: amt };
}

/** Save everyone's chips after a round, so nothing is lost if the app closes. */
export function blackjackSaveTable(p: Profile, you: number, regulars: Record<string, number>): Profile {
  const t = p.casino.blackjackTable;
  if (!t) return p;
  return { ...p, casino: { ...p.casino, blackjackTable: { ...t, you, regulars: { ...regulars } } } };
}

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
export function blackjackCashOut(p: Profile, session: BlackjackSession, roster: readonly Regular[], now: string): { profile: Profile; net: number; cashed: number } {
  const t = p.casino.blackjackTable;
  const cashed = t?.you ?? 0;
  const net = cashed - session.broughtIn;
  const regulars = { ...p.casino.regulars };
  for (const [id, chips] of Object.entries(t?.regulars ?? {})) regulars[id] = balanceOf(p, id) + chips;
  let q: Profile = { ...p, casino: { ...p.casino, regulars, blackjackTable: null } };
  if (cashed > 0) q = addCoins(q, cashed, `${BLACKJACK_GAME_NAME}: cashed out`, now);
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
  q = afterGame(q, roster, session.regularIds.map((id) => ({ id, amount: 0 })));
  return { profile: q, net, cashed };
}

/** Chips left at a blackjack table when the app closed mid-session go back to everyone's balance (spec 15 §6.3). */
export function blackjackRecoverTable(p: Profile, now: string): Profile {
  const t = p.casino.blackjackTable;
  if (!t) return p;
  const regulars = { ...p.casino.regulars };
  for (const [id, chips] of Object.entries(t.regulars)) regulars[id] = balanceOf(p, id) + chips;
  const q: Profile = { ...p, casino: { ...p.casino, regulars, blackjackTable: null } };
  return t.you > 0 ? addCoins(q, t.you, `${BLACKJACK_GAME_NAME}: chips returned from an unfinished game`, now) : q;
}
