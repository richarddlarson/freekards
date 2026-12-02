/**
 * Chips at a casino table (spec 15 §6.3), shared by poker and blackjack: sitting down with a buy-in,
 * a regular taking a seat or topping up, the player buying more chips, saving the table after every
 * hand or round, and handing everyone's chips back. Each game keeps its own saved table in the
 * profile's casino block, and its own statistics (poker-bank.ts, blackjack-bank.ts). Engine-neutral
 * and pure.
 */
import { addCoins, WELCOME_COINS, type Profile } from '../profile/profile.js';

/** Where a game's table is saved, and how it names itself in the coin history. */
export interface TableGame<Id extends string> {
  key: 'pokerTable' | 'blackjackTable';
  /** "Five-Card Draw", "Blackjack": the start of every history entry. */
  name: string;
  stakes(id: Id): { buyIn: number; minBuyIn: number };
}

/** A saved table: its stakes, the player's chips, and each regular's chips by character id. */
export interface SavedTable<Id extends string = string> {
  stakes: Id;
  you: number;
  regulars: Record<string, number>;
}

const STAKES_NAMES: Record<string, string> = { low: 'Low', medium: 'Medium', high: 'High' };

/** Chips someone with this balance sits down with: the buy-in, or all of it if less but at least the minimum. */
export function tableBuyIn(balance: number, stakes: { buyIn: number; minBuyIn: number }): number | null {
  if (balance < stakes.minBuyIn) return null;
  return Math.min(balance, stakes.buyIn);
}

export const regularBalance = (p: Profile, id: string): number => p.casino.regulars[id] ?? WELCOME_COINS;

function tableOf<Id extends string>(p: Profile, g: TableGame<Id>): SavedTable<Id> | null {
  return p.casino[g.key] as SavedTable<Id> | null;
}

function withTable<Id extends string>(p: Profile, g: TableGame<Id>, t: SavedTable<Id> | null, regulars = p.casino.regulars): Profile {
  return { ...p, casino: { ...p.casino, regulars, [g.key]: t } };
}

/**
 * The player and the chosen regulars sit down. Regulars who can't afford the minimum are left out
 * (the caller picks someone else). Throws if the player can't afford the minimum.
 */
export function tableSitDown<Id extends string>(
  p: Profile,
  g: TableGame<Id>,
  stakesId: Id,
  regularIds: readonly string[],
  now: string,
): Profile {
  const stakes = g.stakes(stakesId);
  const you = tableBuyIn(p.coins, stakes);
  if (you === null) throw new RangeError('not enough KardCoins to sit down');
  const regulars = { ...p.casino.regulars };
  const atTable: Record<string, number> = {};
  for (const id of regularIds) {
    const amt = tableBuyIn(regularBalance(p, id), stakes);
    if (amt === null) continue;
    regulars[id] = regularBalance(p, id) - amt;
    atTable[id] = amt;
  }
  const q = addCoins(p, -you, `${g.name}: sat down (${STAKES_NAMES[stakesId] ?? stakesId} stakes)`, now);
  return withTable(q, g, { stakes: stakesId, you, regulars: atTable }, regulars);
}

/** A regular takes an empty seat, or tops up after running short. Returns null if they can't afford it. */
export function tableSeatRegular<Id extends string>(p: Profile, g: TableGame<Id>, id: string): { profile: Profile; chips: number } | null {
  const t = tableOf(p, g);
  if (!t) return null;
  const amt = tableBuyIn(regularBalance(p, id), g.stakes(t.stakes));
  if (amt === null) return null;
  const regulars = { ...p.casino.regulars, [id]: regularBalance(p, id) - amt };
  return { profile: withTable(p, g, { ...t, regulars: { ...t.regulars, [id]: (t.regulars[id] ?? 0) + amt } }, regulars), chips: amt };
}

/** A regular leaves mid-session: their chips go back to their balance. */
export function tableRegularLeaves<Id extends string>(p: Profile, g: TableGame<Id>, id: string): Profile {
  const t = tableOf(p, g);
  if (!t || t.regulars[id] === undefined) return p;
  const { [id]: chips, ...rest } = t.regulars;
  return withTable(p, g, { ...t, regulars: rest }, { ...p.casino.regulars, [id]: regularBalance(p, id) + chips! });
}

/** The player buys more chips. Returns null if the balance is below the minimum. */
export function tableRebuy<Id extends string>(p: Profile, g: TableGame<Id>, now: string): { profile: Profile; chips: number } | null {
  const t = tableOf(p, g);
  if (!t) return null;
  const amt = tableBuyIn(p.coins, g.stakes(t.stakes));
  if (amt === null) return null;
  const q = addCoins(p, -amt, `${g.name}: more chips`, now);
  return { profile: withTable(q, g, { ...t, you: t.you + amt }), chips: amt };
}

/** Save everyone's chips after a hand or round, so nothing is lost if the app closes. */
export function tableSave<Id extends string>(p: Profile, g: TableGame<Id>, you: number, regulars: Record<string, number>): Profile {
  const t = tableOf(p, g);
  if (!t) return p;
  return withTable(p, g, { ...t, you, regulars: { ...regulars } });
}

/**
 * Everyone's chips go back to their balances and the table is cleared. `reason` ends the player's
 * history entry ("cashed out", "chips returned from an unfinished game"); no entry if she has no chips.
 */
export function tableHandBack<Id extends string>(
  p: Profile,
  g: TableGame<Id>,
  reason: string,
  now: string,
): { profile: Profile; cashed: number } {
  const t = tableOf(p, g);
  if (!t) return { profile: p, cashed: 0 };
  const regulars = { ...p.casino.regulars };
  for (const [id, chips] of Object.entries(t.regulars)) regulars[id] = regularBalance(p, id) + chips;
  const q = withTable(p, g, null, regulars);
  return { profile: t.you > 0 ? addCoins(q, t.you, `${g.name}: ${reason}`, now) : q, cashed: t.you };
}
