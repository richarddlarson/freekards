/**
 * Player profiles, statistics, and KardCoins (spec 15, D-049, D-050). Engine-neutral and pure:
 * every function returns new data and never mutates its input. Time and ids are passed in.
 */
import type { Difficulty } from '../core/skill.js';
import type { StakesId } from '../poker/betting.js';
import type { BlackjackStakesId } from '../blackjack/rules.js';
import { DEFAULT_PLAYER_SETTINGS, normalizePlayerSettings, type PlayerSettings } from '../settings/player-settings.js';
import { SOLITAIRE_GAMES, SOLITAIRE_VARIANTS, type SolitaireGame, type SolitaireVariant } from '../solitaire/types.js';
import { solitairePayout, type SolitairePayout } from '../solitaire/coins.js';

export const PROFILE_SCHEMA = 1;
export const WELCOME_COINS = 500;
export const NAME_MAX = 20;
/** Most recent coin transactions kept per profile. */
export const LEDGER_MAX = 50;

/** Hearts payout table (D-050). */
export const HEARTS_PLACE_COINS: readonly number[] = [100, 40, 15, 5];
export const DIFFICULTY_MULTIPLIER: Readonly<Record<Difficulty, number>> = { easy: 1, medium: 1.5, hard: 2 };
export const MOON_BONUS = 25;
/** Spades payout (D-073): win or loss, × difficulty multiplier, plus a flat bonus per Nil the player made. */
export const SPADES_RESULT_COINS = { win: 80, loss: 10 } as const;
export const NIL_BONUS = 25;
/** Gin Rummy and Rummy 500 payouts (D-079): win or loss × difficulty; Gin adds a bonus per gin the player went. */
export const TWO_PLAYER_RESULT_COINS = { win: 80, loss: 10 } as const;
export const GIN_BONUS_COINS = 25;

export interface CoinEntry {
  /** ISO 8601 timestamp. */
  at: string;
  amount: number;
  /** Short human-readable reason, e.g. "Welcome bonus" or "Hearts: 2nd place (Medium)". */
  reason: string;
}

export interface HeartsStats {
  gamesPlayed: number;
  gamesWon: number;
  /** Finishes by place: [1st, 2nd, 3rd, 4th]. */
  placings: [number, number, number, number];
  handsPlayed: number;
  moonsShot: number;
  queensTaken: number;
  /** Lowest final score in a finished game, or null before the first game. */
  bestScore: number | null;
  worstScore: number | null;
  currentWinStreak: number;
  bestWinStreak: number;
  coinsEarned: number;
}

export interface SpadesStats {
  gamesPlayed: number;
  gamesWon: number;
  handsPlayed: number;
  /** Hands where the player's team had a contract (above 0), and how many it made. */
  contractsBid: number;
  contractsMade: number;
  /** Nil bids by the player, and how many succeeded. */
  nilsBid: number;
  nilsMade: number;
  /** Highest final team score in a finished game, or null before the first game. */
  bestScore: number | null;
  currentWinStreak: number;
  bestWinStreak: number;
  coinsEarned: number;
}

export interface GinStats {
  gamesPlayed: number;
  gamesWon: number;
  handsPlayed: number;
  /** Hands the player won (by knocking, gin, or undercutting). */
  handsWon: number;
  gins: number;
  /** Times the player undercut the computer's knock. */
  undercuts: number;
  /** Highest final total (with bonuses) in a game the player won, or null. */
  bestScore: number | null;
  currentWinStreak: number;
  bestWinStreak: number;
  coinsEarned: number;
}

export interface Rummy500Stats {
  gamesPlayed: number;
  gamesWon: number;
  handsPlayed: number;
  /** Hands the player ended by going out. */
  wentOut: number;
  /** Highest score in one hand, or null. */
  bestHand: number | null;
  /** Highest final score, or null. */
  bestScore: number | null;
  currentWinStreak: number;
  bestWinStreak: number;
  coinsEarned: number;
}

/** Five-Card Draw statistics (spec 15 §2, D-090). A session is one visit to the table. */
export interface PokerStats {
  sessions: number;
  handsPlayed: number;
  /** Hands where the player won at least part of a pot. */
  handsWon: number;
  /** Largest single pot the player won (their share), or null. */
  biggestPot: number | null;
  /** The best hand the player showed down (and its name), or null. */
  bestHand: { score: number; name: string } | null;
  /** Chips taken from the table minus chips brought to it, over every session. */
  netCoins: number;
  /** Best single-session result, or null. */
  bestSession: number | null;
}

/** Poker preferences: game, stakes, difficulty, and opponents for West, North, East (or null for Random). */
export interface PokerPrefs {
  difficulty: Difficulty;
  stakes: StakesId;
  opponents: string[] | null;
}

/** Chips at the poker table, saved after every hand (spec 15 §6.3). */
export interface PokerTableSave {
  stakes: StakesId;
  /** The player's chips. */
  you: number;
  /** Each computer player's chips, by character id. */
  regulars: Record<string, number>;
}

/** Blackjack statistics (spec 15 §2, D-124). A session is one visit to the table. */
export interface BlackjackStats {
  sessions: number;
  /** Rounds the player was dealt into (a split still counts as one). */
  roundsPlayed: number;
  /** Rounds that ended with more chips than they started with. */
  roundsWon: number;
  /** Two-card 21s (not after a split). */
  blackjacks: number;
  /** Largest single-round win, or null. */
  biggestWin: number | null;
  /** Chips taken from the table minus chips brought to it, over every session. */
  netCoins: number;
  /** Best single-session result, or null. */
  bestSession: number | null;
}

/** Blackjack choices on the setup screen (spec 23 §4.1). */
export interface BlackjackPrefs {
  difficulty: Difficulty;
  stakes: BlackjackStakesId;
  /** Regulars at the table with the player, 0–4. */
  regulars: 0 | 1 | 2 | 3 | 4;
  /** Character ids (as many as `regulars`), or null for Random. */
  opponents: string[] | null;
  decks: 1 | 2 | 6;
  dealerHitsSoft17: boolean;
  surrender: boolean;
}

export const DEFAULT_BLACKJACK_PREFS: BlackjackPrefs = {
  difficulty: 'medium',
  stakes: 'low',
  regulars: 2,
  opponents: null,
  decks: 6,
  dealerHitsSoft17: false,
  surrender: false,
};

export function emptyBlackjackStats(): BlackjackStats {
  return { sessions: 0, roundsPlayed: 0, roundsWon: 0, blackjacks: 0, biggestWin: null, netCoins: 0, bestSession: null };
}

/** Chips at the blackjack table, saved after every round (spec 15 §6.3). */
export interface BlackjackTableSave {
  stakes: BlackjackStakesId;
  you: number;
  regulars: Record<string, number>;
}

/** The casino regulars (spec 15 §6, D-090): the computer characters' own KardCoins. */
export interface CasinoState {
  /** Balance by character id. */
  regulars: Record<string, number>;
  /** Background rounds played so far (seeds the next one). */
  rounds: number;
  /** Background rounds still owed to catch up a profile made before the regulars existed. */
  catchUp: number;
  /** Chips at a poker table, or null when the player isn't sitting at one. */
  pokerTable: PokerTableSave | null;
  /** Chips at a blackjack table, or null when the player isn't sitting at one (D-124). */
  blackjackTable: BlackjackTableSave | null;
}

/** Solitaire statistics, kept for each variant (spec 15 §2, spec 20 §9). */
export interface SolitaireStats {
  gamesPlayed: number;
  gamesWon: number;
  currentWinStreak: number;
  bestWinStreak: number;
  /** Fastest win in seconds, and fewest moves in a win, or null before the first win. */
  bestTime: number | null;
  fewestMoves: number | null;
  coinsEarned: number;
}

/**
 * Solitaire choices (spec 20 §8.1): the game, its options, who watches (a character id, or null for
 * Random), and whether the place a dragged card can go glows (D-108).
 */
export interface SolitairePrefs {
  game: SolitaireGame;
  klondikeDraw: 1 | 3;
  spiderSuits: 1 | 2 | 4;
  commentator: string | null;
  highlightMatches: boolean;
}

export const DEFAULT_SOLITAIRE_PREFS: SolitairePrefs = {
  game: 'klondike',
  klondikeDraw: 1,
  spiderSuits: 1,
  commentator: null,
  highlightMatches: false,
};

/** Kings Corners statistics (spec 15 §2, D-116). */
export interface KingsStats {
  gamesPlayed: number;
  gamesWon: number;
  currentWinStreak: number;
  bestWinStreak: number;
  handsPlayed: number;
  /** Hands the player went out. */
  handsWon: number;
  /** Kings the player put into a corner. */
  kingsCornered: number;
  /** Lowest final score in a game to 25 or 50 points (a single-hand game doesn't count), or null. */
  bestScore: number | null;
  coinsEarned: number;
}

/** Kings Corners choices on the setup screen (spec 21 §6.1). */
export interface KingsPrefs {
  difficulty: Difficulty;
  /** 2–4, the player included. */
  players: 2 | 3 | 4;
  /** 25, 50, or null for a single hand. */
  targetScore: 25 | 50 | null;
  draw: 'end' | 'start';
  mustPlay: boolean;
  /** Draw: End of turn only. Drawing is required even after playing a card (D-138); false = optional. */
  mustDraw: boolean;
  /** Character ids in seat order (1 to 3 of them), or null for Random. */
  opponents: string[] | null;
}

export const DEFAULT_KINGS_PREFS: KingsPrefs = {
  difficulty: 'medium',
  players: 4,
  targetScore: 25,
  draw: 'end',
  mustPlay: false,
  mustDraw: false,
  opponents: null,
};

export function emptyKingsStats(): KingsStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentWinStreak: 0,
    bestWinStreak: 0,
    handsPlayed: 0,
    handsWon: 0,
    kingsCornered: 0,
    bestScore: null,
    coinsEarned: 0,
  };
}

/** Preferences for a 2-player game: difficulty and the opponent's character id (or null for Random). */
export interface TwoPlayerPrefs {
  difficulty: Difficulty;
  opponent: string | null;
}

export interface SpadesPrefs {
  difficulty: Difficulty;
  targetScore: 300 | 500;
  /** Character ids for North (partner), West, East, or null for Random. */
  players: string[] | null;
}

export interface HeartsPrefs {
  difficulty: Difficulty;
  ruleSet: 'standard' | 'jack-of-diamonds';
  /** Opponent ids for West, North, East, or null for Random. */
  opponents: string[] | null;
}

export interface Profile {
  schemaVersion: 1;
  id: string;
  name: string;
  createdAt: string;
  coins: number;
  ledger: CoinEntry[];
  stats: {
    hearts: HeartsStats;
    spades: SpadesStats;
    gin: GinStats;
    rummy500: Rummy500Stats;
    fiveCardDraw: PokerStats;
    solitaire: Record<SolitaireVariant, SolitaireStats>;
    kingsCorners: KingsStats;
    blackjack: BlackjackStats;
  };
  prefs: {
    hearts: HeartsPrefs;
    spades: SpadesPrefs;
    gin: TwoPlayerPrefs;
    rummy500: TwoPlayerPrefs;
    poker: PokerPrefs;
    solitaire: SolitairePrefs;
    kingsCorners: KingsPrefs;
    blackjack: BlackjackPrefs;
  };
  casino: CasinoState;
  /** The player's settings (spec 16). */
  settings: PlayerSettings;
}

export interface ProfilesFile {
  schemaVersion: 1;
  activeProfileId: string | null;
  profiles: Profile[];
}

export function emptyHeartsStats(): HeartsStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    placings: [0, 0, 0, 0],
    handsPlayed: 0,
    moonsShot: 0,
    queensTaken: 0,
    bestScore: null,
    worstScore: null,
    currentWinStreak: 0,
    bestWinStreak: 0,
    coinsEarned: 0,
  };
}

export const DEFAULT_HEARTS_PREFS: HeartsPrefs = { difficulty: 'medium', ruleSet: 'standard', opponents: null };

export function emptySpadesStats(): SpadesStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    handsPlayed: 0,
    contractsBid: 0,
    contractsMade: 0,
    nilsBid: 0,
    nilsMade: 0,
    bestScore: null,
    currentWinStreak: 0,
    bestWinStreak: 0,
    coinsEarned: 0,
  };
}

export const DEFAULT_SPADES_PREFS: SpadesPrefs = { difficulty: 'medium', targetScore: 300, players: null };

export function emptyGinStats(): GinStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    handsPlayed: 0,
    handsWon: 0,
    gins: 0,
    undercuts: 0,
    bestScore: null,
    currentWinStreak: 0,
    bestWinStreak: 0,
    coinsEarned: 0,
  };
}

export function emptyRummy500Stats(): Rummy500Stats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    handsPlayed: 0,
    wentOut: 0,
    bestHand: null,
    bestScore: null,
    currentWinStreak: 0,
    bestWinStreak: 0,
    coinsEarned: 0,
  };
}

export const DEFAULT_TWO_PLAYER_PREFS: TwoPlayerPrefs = { difficulty: 'medium', opponent: null };

export function emptyPokerStats(): PokerStats {
  return { sessions: 0, handsPlayed: 0, handsWon: 0, biggestPot: null, bestHand: null, netCoins: 0, bestSession: null };
}

export const DEFAULT_POKER_PREFS: PokerPrefs = { difficulty: 'medium', stakes: 'low', opponents: null };

export function emptySolitaireStats(): SolitaireStats {
  return { gamesPlayed: 0, gamesWon: 0, currentWinStreak: 0, bestWinStreak: 0, bestTime: null, fewestMoves: null, coinsEarned: 0 };
}

export function emptySolitaireRecord(): Record<SolitaireVariant, SolitaireStats> {
  return Object.fromEntries(SOLITAIRE_VARIANTS.map((v) => [v, emptySolitaireStats()])) as Record<SolitaireVariant, SolitaireStats>;
}

function normalizeSolitaireRecord(raw: unknown): Record<SolitaireVariant, SolitaireStats> {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<SolitaireVariant, Partial<SolitaireStats>>>;
  return Object.fromEntries(SOLITAIRE_VARIANTS.map((v) => [v, { ...emptySolitaireStats(), ...(r[v] ?? {}) }])) as Record<
    SolitaireVariant,
    SolitaireStats
  >;
}

function normalizeSolitairePrefs(raw: unknown): SolitairePrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SolitairePrefs>;
  return {
    game: SOLITAIRE_GAMES.includes(r.game as SolitaireGame) ? (r.game as SolitaireGame) : 'klondike',
    klondikeDraw: r.klondikeDraw === 3 ? 3 : 1,
    spiderSuits: r.spiderSuits === 2 || r.spiderSuits === 4 ? r.spiderSuits : 1,
    commentator: typeof r.commentator === 'string' ? r.commentator : null,
    highlightMatches: r.highlightMatches === true,
  };
}

export function emptyCasino(): CasinoState {
  return { regulars: {}, rounds: 0, catchUp: 0, pokerTable: null, blackjackTable: null };
}

function normalizePokerPrefs(raw: unknown): PokerPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<PokerPrefs>;
  const difficulty = r.difficulty === 'easy' || r.difficulty === 'medium' || r.difficulty === 'hard' ? r.difficulty : 'medium';
  const stakes = r.stakes === 'medium' || r.stakes === 'high' ? r.stakes : 'low';
  const opponents =
    Array.isArray(r.opponents) && r.opponents.length === 3 && r.opponents.every((x) => typeof x === 'string') ? [...r.opponents] : null;
  return { difficulty, stakes, opponents };
}

const wholeCoins = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : null);

function normalizeCoinMap(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === 'object') for (const [k, v] of Object.entries(raw)) if (wholeCoins(v) !== null) out[k] = wholeCoins(v)!;
  return out;
}

/**
 * Repair the casino block. A profile saved before it existed starts with no regulars and owes one
 * background round per game it has finished (at most CATCH_UP_MAX), so the regulars' balances look
 * lived-in (spec 15 §6.1).
 */
function normalizeCasino(raw: unknown, gamesFinished: number): CasinoState {
  if (!raw || typeof raw !== 'object') return { ...emptyCasino(), catchUp: Math.min(CATCH_UP_MAX, gamesFinished) };
  const r = raw as Partial<CasinoState>;
  const t = r.pokerTable as Partial<PokerTableSave> | null | undefined;
  const pokerTable =
    t && typeof t === 'object' && wholeCoins(t.you) !== null
      ? {
          stakes: t.stakes === 'medium' || t.stakes === 'high' ? t.stakes : ('low' as StakesId),
          you: wholeCoins(t.you)!,
          regulars: normalizeCoinMap(t.regulars),
        }
      : null;
  const b = r.blackjackTable as Partial<BlackjackTableSave> | null | undefined;
  const blackjackTable =
    b && typeof b === 'object' && wholeCoins(b.you) !== null
      ? {
          stakes: b.stakes === 'medium' || b.stakes === 'high' ? b.stakes : ('low' as BlackjackStakesId),
          you: wholeCoins(b.you)!,
          regulars: normalizeCoinMap(b.regulars),
        }
      : null;
  return {
    regulars: normalizeCoinMap(r.regulars),
    rounds: wholeCoins(r.rounds) ?? 0,
    catchUp: Math.min(CATCH_UP_MAX, wholeCoins(r.catchUp) ?? 0),
    pokerTable,
    blackjackTable,
  };
}

/** At most this many catch-up rounds for an older profile. */
export const CATCH_UP_MAX = 300;

function normalizeTwoPlayerPrefs(raw: unknown): TwoPlayerPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<TwoPlayerPrefs>;
  const difficulty = r.difficulty === 'easy' || r.difficulty === 'medium' || r.difficulty === 'hard' ? r.difficulty : 'medium';
  return { difficulty, opponent: typeof r.opponent === 'string' ? r.opponent : null };
}

function normalizeSpadesPrefs(raw: unknown): SpadesPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SpadesPrefs>;
  const difficulty =
    r.difficulty === 'easy' || r.difficulty === 'medium' || r.difficulty === 'hard' ? r.difficulty : DEFAULT_SPADES_PREFS.difficulty;
  const targetScore = r.targetScore === 500 ? 500 : 300;
  const players =
    Array.isArray(r.players) && r.players.length === 3 && r.players.every((x) => typeof x === 'string') ? [...r.players] : null;
  return { difficulty, targetScore, players };
}

function normalizeBlackjackPrefs(raw: unknown): BlackjackPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<BlackjackPrefs>;
  const D = DEFAULT_BLACKJACK_PREFS;
  const difficulty = r.difficulty === 'easy' || r.difficulty === 'medium' || r.difficulty === 'hard' ? r.difficulty : D.difficulty;
  const stakes = r.stakes === 'medium' || r.stakes === 'high' ? r.stakes : 'low';
  const regulars =
    r.regulars === 0 || r.regulars === 1 || r.regulars === 2 || r.regulars === 3 || r.regulars === 4 ? r.regulars : D.regulars;
  const opponents =
    Array.isArray(r.opponents) && r.opponents.length >= 1 && r.opponents.length <= 4 && r.opponents.every((x) => typeof x === 'string')
      ? [...r.opponents]
      : null;
  const decks = r.decks === 1 || r.decks === 2 ? r.decks : 6;
  return { difficulty, stakes, regulars, opponents, decks, dealerHitsSoft17: r.dealerHitsSoft17 === true, surrender: r.surrender === true };
}

function normalizeKingsPrefs(raw: unknown): KingsPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<KingsPrefs>;
  const difficulty =
    r.difficulty === 'easy' || r.difficulty === 'medium' || r.difficulty === 'hard' ? r.difficulty : DEFAULT_KINGS_PREFS.difficulty;
  const players = r.players === 2 || r.players === 3 || r.players === 4 ? r.players : DEFAULT_KINGS_PREFS.players;
  const targetScore = r.targetScore === 50 ? 50 : r.targetScore === null ? null : 25;
  const opponents =
    Array.isArray(r.opponents) && r.opponents.length >= 1 && r.opponents.length <= 3 && r.opponents.every((x) => typeof x === 'string')
      ? [...r.opponents]
      : null;
  return {
    difficulty,
    players,
    targetScore,
    draw: r.draw === 'start' ? 'start' : 'end',
    mustPlay: r.mustPlay === true,
    mustDraw: r.mustDraw === true,
    opponents,
  };
}

/** Trim, collapse spaces, and cap the length. Returns null if nothing usable remains. */
export function cleanName(raw: string): string | null {
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
  return name.length > 0 ? name : null;
}

export function addCoins(p: Profile, amount: number, reason: string, now: string): Profile {
  const ledger = [{ at: now, amount, reason }, ...p.ledger].slice(0, LEDGER_MAX);
  return { ...p, coins: p.coins + amount, ledger };
}

export function createProfile(name: string, id: string, now: string, prefs: HeartsPrefs = DEFAULT_HEARTS_PREFS): Profile {
  const clean = cleanName(name);
  if (!clean) throw new RangeError('profile name is empty');
  const base: Profile = {
    schemaVersion: PROFILE_SCHEMA,
    id,
    name: clean,
    createdAt: now,
    coins: 0,
    ledger: [],
    stats: {
      hearts: emptyHeartsStats(),
      spades: emptySpadesStats(),
      gin: emptyGinStats(),
      rummy500: emptyRummy500Stats(),
      fiveCardDraw: emptyPokerStats(),
      solitaire: emptySolitaireRecord(),
      kingsCorners: emptyKingsStats(),
      blackjack: emptyBlackjackStats(),
    },
    prefs: {
      hearts: { ...prefs, opponents: prefs.opponents ? [...prefs.opponents] : null },
      spades: { ...DEFAULT_SPADES_PREFS },
      gin: { ...DEFAULT_TWO_PLAYER_PREFS },
      rummy500: { ...DEFAULT_TWO_PLAYER_PREFS },
      poker: { ...DEFAULT_POKER_PREFS },
      solitaire: { ...DEFAULT_SOLITAIRE_PREFS },
      kingsCorners: { ...DEFAULT_KINGS_PREFS },
      blackjack: { ...DEFAULT_BLACKJACK_PREFS },
    },
    settings: { ...DEFAULT_PLAYER_SETTINGS },
    casino: emptyCasino(),
  };
  return addCoins(base, WELCOME_COINS, 'Welcome bonus', now);
}

/** Standard competition ranking (1 + number of strictly better scores); lower Hearts score is better. */
export function heartsPlaces(scores: readonly number[]): number[] {
  return scores.map((s) => 1 + scores.filter((o) => o < s).length);
}

export interface HeartsPayout {
  place: number;
  placeCoins: number;
  multiplier: number;
  moonBonus: number;
  total: number;
}

/** Coins for one finished Hearts game (D-050). */
export function heartsPayout(place: number, difficulty: Difficulty, moonsShot: number): HeartsPayout {
  const placeCoins = HEARTS_PLACE_COINS[Math.min(Math.max(place, 1), 4) - 1]!;
  const multiplier = DIFFICULTY_MULTIPLIER[difficulty];
  const moonBonus = MOON_BONUS * moonsShot;
  return { place, placeCoins, multiplier, moonBonus, total: Math.round(placeCoins * multiplier) + moonBonus };
}

export interface HeartsGameSummary {
  /** Final game scores, indexed by seat; seat 0 is the player. */
  finalScores: readonly number[];
  handsPlayed: number;
  /** Moons shot and Queens of Spades taken by the player during this game. */
  moonsShot: number;
  queensTaken: number;
  difficulty: Difficulty;
}

const PLACE_NAMES = ['1st', '2nd', '3rd', '4th'];
export const DIFFICULTY_NAMES: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/** Record a finished Hearts game for the player in seat 0. Abandoned games are never recorded. */
export function recordHeartsGame(p: Profile, g: HeartsGameSummary, now: string): { profile: Profile; payout: HeartsPayout } {
  const place = heartsPlaces(g.finalScores)[0]!;
  const payout = heartsPayout(place, g.difficulty, g.moonsShot);
  const s = p.stats.hearts;
  const score = g.finalScores[0]!;
  const won = place === 1;
  const placings = [...s.placings] as HeartsStats['placings'];
  placings[place - 1]! += 1;
  const streak = won ? s.currentWinStreak + 1 : 0;
  const hearts: HeartsStats = {
    gamesPlayed: s.gamesPlayed + 1,
    gamesWon: s.gamesWon + (won ? 1 : 0),
    placings,
    handsPlayed: s.handsPlayed + g.handsPlayed,
    moonsShot: s.moonsShot + g.moonsShot,
    queensTaken: s.queensTaken + g.queensTaken,
    bestScore: s.bestScore === null ? score : Math.min(s.bestScore, score),
    worstScore: s.worstScore === null ? score : Math.max(s.worstScore, score),
    currentWinStreak: streak,
    bestWinStreak: Math.max(s.bestWinStreak, streak),
    coinsEarned: s.coinsEarned + payout.total,
  };
  const reason = `Hearts: ${PLACE_NAMES[place - 1]} place (${DIFFICULTY_NAMES[g.difficulty]})${g.moonsShot ? ` + ${g.moonsShot} moon${g.moonsShot > 1 ? 's' : ''}` : ''}`;
  const updated = addCoins({ ...p, stats: { ...p.stats, hearts } }, payout.total, reason, now);
  return { profile: updated, payout };
}

export interface SpadesPayout {
  won: boolean;
  resultCoins: number;
  multiplier: number;
  nilBonus: number;
  total: number;
}

/** Coins for one finished Spades game (D-073). */
export function spadesPayout(won: boolean, difficulty: Difficulty, nilsMade: number): SpadesPayout {
  const resultCoins = won ? SPADES_RESULT_COINS.win : SPADES_RESULT_COINS.loss;
  const multiplier = DIFFICULTY_MULTIPLIER[difficulty];
  const nilBonus = NIL_BONUS * nilsMade;
  return { won, resultCoins, multiplier, nilBonus, total: Math.round(resultCoins * multiplier) + nilBonus };
}

export interface SpadesGameSummary {
  won: boolean;
  /** The player's team's final score. */
  teamScore: number;
  handsPlayed: number;
  contractsBid: number;
  contractsMade: number;
  /** Nil bids by the player during this game, and how many succeeded. */
  nilsBid: number;
  nilsMade: number;
  difficulty: Difficulty;
}

/** Record a finished Spades game for the player. Abandoned games are never recorded. */
export function recordSpadesGame(p: Profile, g: SpadesGameSummary, now: string): { profile: Profile; payout: SpadesPayout } {
  const payout = spadesPayout(g.won, g.difficulty, g.nilsMade);
  const s = p.stats.spades;
  const streak = g.won ? s.currentWinStreak + 1 : 0;
  const spades: SpadesStats = {
    gamesPlayed: s.gamesPlayed + 1,
    gamesWon: s.gamesWon + (g.won ? 1 : 0),
    handsPlayed: s.handsPlayed + g.handsPlayed,
    contractsBid: s.contractsBid + g.contractsBid,
    contractsMade: s.contractsMade + g.contractsMade,
    nilsBid: s.nilsBid + g.nilsBid,
    nilsMade: s.nilsMade + g.nilsMade,
    bestScore: s.bestScore === null ? g.teamScore : Math.max(s.bestScore, g.teamScore),
    currentWinStreak: streak,
    bestWinStreak: Math.max(s.bestWinStreak, streak),
    coinsEarned: s.coinsEarned + payout.total,
  };
  const reason = `Spades: ${g.won ? 'won' : 'lost'} (${DIFFICULTY_NAMES[g.difficulty]})${g.nilsMade ? ` + ${g.nilsMade} Nil${g.nilsMade > 1 ? 's' : ''}` : ''}`;
  const updated = addCoins({ ...p, stats: { ...p.stats, spades } }, payout.total, reason, now);
  return { profile: updated, payout };
}

export interface TwoPlayerPayout {
  won: boolean;
  resultCoins: number;
  multiplier: number;
  /** Gin Rummy: 25 per gin the player went (not multiplied); 0 in Rummy 500. */
  bonus: number;
  total: number;
}

/** Coins for one finished Gin Rummy or Rummy 500 game (D-079). */
export function twoPlayerPayout(won: boolean, difficulty: Difficulty, gins = 0): TwoPlayerPayout {
  const resultCoins = won ? TWO_PLAYER_RESULT_COINS.win : TWO_PLAYER_RESULT_COINS.loss;
  const multiplier = DIFFICULTY_MULTIPLIER[difficulty];
  const bonus = GIN_BONUS_COINS * gins;
  return { won, resultCoins, multiplier, bonus, total: Math.round(resultCoins * multiplier) + bonus };
}

export interface GinGameSummary {
  won: boolean;
  /** The player's final total, with bonuses. */
  finalTotal: number;
  handsPlayed: number;
  handsWon: number;
  gins: number;
  undercuts: number;
  difficulty: Difficulty;
}

/** Record a finished Gin Rummy game. Abandoned games are never recorded. */
export function recordGinGame(p: Profile, g: GinGameSummary, now: string): { profile: Profile; payout: TwoPlayerPayout } {
  const payout = twoPlayerPayout(g.won, g.difficulty, g.gins);
  const s = p.stats.gin;
  const streak = g.won ? s.currentWinStreak + 1 : 0;
  const gin: GinStats = {
    gamesPlayed: s.gamesPlayed + 1,
    gamesWon: s.gamesWon + (g.won ? 1 : 0),
    handsPlayed: s.handsPlayed + g.handsPlayed,
    handsWon: s.handsWon + g.handsWon,
    gins: s.gins + g.gins,
    undercuts: s.undercuts + g.undercuts,
    bestScore: g.won ? Math.max(s.bestScore ?? 0, g.finalTotal) : s.bestScore,
    currentWinStreak: streak,
    bestWinStreak: Math.max(s.bestWinStreak, streak),
    coinsEarned: s.coinsEarned + payout.total,
  };
  const reason = `Gin Rummy: ${g.won ? 'won' : 'lost'} (${DIFFICULTY_NAMES[g.difficulty]})${g.gins ? ` + ${g.gins} gin${g.gins > 1 ? 's' : ''}` : ''}`;
  return { profile: addCoins({ ...p, stats: { ...p.stats, gin } }, payout.total, reason, now), payout };
}

export interface Rummy500GameSummary {
  won: boolean;
  finalScore: number;
  handsPlayed: number;
  wentOut: number;
  /** The player's best single-hand score this game. */
  bestHand: number | null;
  difficulty: Difficulty;
}

/** Record a finished Rummy 500 game. Abandoned games are never recorded. */
export function recordRummy500Game(p: Profile, g: Rummy500GameSummary, now: string): { profile: Profile; payout: TwoPlayerPayout } {
  const payout = twoPlayerPayout(g.won, g.difficulty);
  const s = p.stats.rummy500;
  const streak = g.won ? s.currentWinStreak + 1 : 0;
  const best = (a: number | null, b: number | null): number | null => (a === null ? b : b === null ? a : Math.max(a, b));
  const rummy500: Rummy500Stats = {
    gamesPlayed: s.gamesPlayed + 1,
    gamesWon: s.gamesWon + (g.won ? 1 : 0),
    handsPlayed: s.handsPlayed + g.handsPlayed,
    wentOut: s.wentOut + g.wentOut,
    bestHand: best(s.bestHand, g.bestHand),
    bestScore: best(s.bestScore, g.finalScore),
    currentWinStreak: streak,
    bestWinStreak: Math.max(s.bestWinStreak, streak),
    coinsEarned: s.coinsEarned + payout.total,
  };
  const reason = `Rummy 500: ${g.won ? 'won' : 'lost'} (${DIFFICULTY_NAMES[g.difficulty]})`;
  return { profile: addCoins({ ...p, stats: { ...p.stats, rummy500 } }, payout.total, reason, now), payout };
}

/** Kings Corners payout by place (D-116), by number of players: 2, 3, or 4. */
export const KINGS_PLACE_COINS: Readonly<Record<2 | 3 | 4, readonly number[]>> = { 2: [60, 10], 3: [80, 25, 10], 4: [100, 40, 15, 5] };
/** The game length scales the place coins: to 25 ×1, to 50 ×1.5, a single hand ×0.5. */
export const KINGS_LENGTH_FACTOR = { 25: 1, 50: 1.5, single: 0.5 } as const;
/** Flat bonus per hand the player went out (not multiplied). */
export const KINGS_OUT_BONUS = 5;

export interface KingsPayout {
  place: number;
  placeCoins: number;
  multiplier: number;
  lengthFactor: number;
  bonus: number;
  total: number;
}

export function kingsLengthFactor(targetScore: 25 | 50 | null): number {
  return targetScore === null ? KINGS_LENGTH_FACTOR.single : KINGS_LENGTH_FACTOR[targetScore];
}

/** Coins for one finished Kings Corners game, for a player finishing in `place` (1 = first; ties share). */
export function kingsPayout(
  place: number,
  players: 2 | 3 | 4,
  targetScore: 25 | 50 | null,
  difficulty: Difficulty,
  handsOut: number,
): KingsPayout {
  const table = KINGS_PLACE_COINS[players];
  const placeCoins = table[Math.min(Math.max(place, 1), table.length) - 1]!;
  const multiplier = DIFFICULTY_MULTIPLIER[difficulty];
  const lengthFactor = kingsLengthFactor(targetScore);
  const bonus = KINGS_OUT_BONUS * handsOut;
  return { place, placeCoins, multiplier, lengthFactor, bonus, total: Math.round(placeCoins * multiplier * lengthFactor) + bonus };
}

export interface KingsGameSummary {
  /** Final scores by player; player 0 is the human. */
  finalScores: readonly number[];
  players: 2 | 3 | 4;
  targetScore: 25 | 50 | null;
  difficulty: Difficulty;
  handsPlayed: number;
  /** Hands the player went out, and Kings the player put into corners, this game. */
  handsWon: number;
  kingsCornered: number;
}

/** Finishing places: standard competition ranking, lower score is better (as in Hearts). */
export function kingsPlacesOf(scores: readonly number[]): number[] {
  return heartsPlaces(scores);
}

/** Record a finished Kings Corners game. Abandoned games are never recorded. */
export function recordKingsGame(p: Profile, g: KingsGameSummary, now: string): { profile: Profile; payout: KingsPayout } {
  const place = kingsPlacesOf(g.finalScores)[0]!;
  const payout = kingsPayout(place, g.players, g.targetScore, g.difficulty, g.handsWon);
  const s = p.stats.kingsCorners;
  const won = place === 1;
  const streak = won ? s.currentWinStreak + 1 : 0;
  const score = g.finalScores[0]!;
  const kingsCorners: KingsStats = {
    gamesPlayed: s.gamesPlayed + 1,
    gamesWon: s.gamesWon + (won ? 1 : 0),
    currentWinStreak: streak,
    bestWinStreak: Math.max(s.bestWinStreak, streak),
    handsPlayed: s.handsPlayed + g.handsPlayed,
    handsWon: s.handsWon + g.handsWon,
    kingsCornered: s.kingsCornered + g.kingsCornered,
    bestScore: g.targetScore === null ? s.bestScore : s.bestScore === null ? score : Math.min(s.bestScore, score),
    coinsEarned: s.coinsEarned + payout.total,
  };
  const out = g.handsWon ? ` + ${g.handsWon} hand${g.handsWon > 1 ? 's' : ''} out` : '';
  const reason = `Kings Corners: ${PLACE_NAMES[place - 1]} place (${DIFFICULTY_NAMES[g.difficulty]})${out}`;
  return { profile: addCoins({ ...p, stats: { ...p.stats, kingsCorners } }, payout.total, reason, now), payout };
}

/** The names used in coin history and on the stats page (spec 20 §9). */
export const SOLITAIRE_NAMES: Readonly<Record<SolitaireVariant, string>> = {
  'klondike-1': 'Klondike (draw 1)',
  'klondike-3': 'Klondike (draw 3)',
  freecell: 'FreeCell',
  'spider-1': 'Spider (1 suit)',
  'spider-2': 'Spider (2 suits)',
  'spider-4': 'Spider (4 suits)',
  pyramid: 'Pyramid',
  golf: 'Golf',
};

export interface SolitaireGameSummary {
  variant: SolitaireVariant;
  won: boolean;
  /** Cards cleared and cards to clear (spec 20 §7: progress). */
  done: number;
  total: number;
  /** Play time in seconds and moves made. */
  seconds: number;
  moves: number;
}

/**
 * Record a finished solitaire game: a win, or a game the player gave up or got stuck in (spec 20 §9).
 * A game left without giving up is never recorded.
 */
export function recordSolitaireGame(
  p: Profile,
  g: SolitaireGameSummary,
  now: string,
): { profile: Profile; payout: SolitairePayout; newBestTime: boolean } {
  const payout = solitairePayout(g.variant, g.won, g.done, g.total);
  const s = p.stats.solitaire[g.variant];
  const streak = g.won ? s.currentWinStreak + 1 : 0;
  const newBestTime = g.won && s.bestTime !== null && g.seconds < s.bestTime;
  const next: SolitaireStats = {
    gamesPlayed: s.gamesPlayed + 1,
    gamesWon: s.gamesWon + (g.won ? 1 : 0),
    currentWinStreak: streak,
    bestWinStreak: Math.max(s.bestWinStreak, streak),
    bestTime: g.won ? Math.min(s.bestTime ?? Infinity, g.seconds) : s.bestTime,
    fewestMoves: g.won ? Math.min(s.fewestMoves ?? Infinity, g.moves) : s.fewestMoves,
    coinsEarned: s.coinsEarned + payout.coins,
  };
  const name = SOLITAIRE_NAMES[g.variant];
  const reason = g.won ? `${name}: won` : `${name}: ${g.done} of ${g.total} cards cleared`;
  const stats = { ...p.stats, solitaire: { ...p.stats.solitaire, [g.variant]: next } };
  const withStats = { ...p, stats };
  return { profile: payout.coins > 0 ? addCoins(withStats, payout.coins, reason, now) : withStats, payout, newBestTime };
}

export function winRate(s: { gamesPlayed: number; gamesWon: number }): number | null {
  return s.gamesPlayed === 0 ? null : s.gamesWon / s.gamesPlayed;
}

/**
 * Validate and repair a profiles file read from disk. Unknown or malformed data never crashes the
 * game: bad profiles are dropped and missing fields get defaults.
 */
export function normalizeProfilesFile(raw: unknown): ProfilesFile {
  const empty: ProfilesFile = { schemaVersion: 1, activeProfileId: null, profiles: [] };
  if (!raw || typeof raw !== 'object') return empty;
  const r = raw as Partial<ProfilesFile>;
  const profiles: Profile[] = [];
  for (const x of Array.isArray(r.profiles) ? r.profiles : []) {
    const p = x as Partial<Profile>;
    const name = typeof p.name === 'string' ? cleanName(p.name) : null;
    if (typeof p.id !== 'string' || !name) continue;
    const hs = { ...emptyHeartsStats(), ...(p.stats?.hearts ?? {}) };
    const ss = { ...emptySpadesStats(), ...(p.stats?.spades ?? {}) };
    const hp = { ...DEFAULT_HEARTS_PREFS, ...(p.prefs?.hearts ?? {}) };
    const sp = normalizeSpadesPrefs(p.prefs?.spades);
    const gs = { ...emptyGinStats(), ...(p.stats?.gin ?? {}) };
    const rs = { ...emptyRummy500Stats(), ...(p.stats?.rummy500 ?? {}) };
    const ps = { ...emptyPokerStats(), ...(p.stats?.fiveCardDraw ?? {}) };
    const sol = normalizeSolitaireRecord(p.stats?.solitaire);
    const ks = { ...emptyKingsStats(), ...(p.stats?.kingsCorners ?? {}) };
    const bs = { ...emptyBlackjackStats(), ...(p.stats?.blackjack ?? {}) };
    const finished =
      hs.gamesPlayed +
      ss.gamesPlayed +
      gs.gamesPlayed +
      rs.gamesPlayed +
      ps.sessions +
      ks.gamesPlayed +
      bs.sessions +
      Object.values(sol).reduce((n, x) => n + x.gamesPlayed, 0);
    profiles.push({
      schemaVersion: 1,
      id: p.id,
      name,
      createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date(0).toISOString(),
      coins: Number.isFinite(p.coins) ? Math.max(0, Math.floor(p.coins as number)) : 0,
      ledger: Array.isArray(p.ledger) ? p.ledger.slice(0, LEDGER_MAX) : [],
      stats: { hearts: hs, spades: ss, gin: gs, rummy500: rs, fiveCardDraw: ps, solitaire: sol, kingsCorners: ks, blackjack: bs },
      prefs: {
        hearts: hp,
        spades: sp,
        gin: normalizeTwoPlayerPrefs(p.prefs?.gin),
        rummy500: normalizeTwoPlayerPrefs(p.prefs?.rummy500),
        poker: normalizePokerPrefs(p.prefs?.poker),
        solitaire: normalizeSolitairePrefs(p.prefs?.solitaire),
        kingsCorners: normalizeKingsPrefs(p.prefs?.kingsCorners),
        blackjack: normalizeBlackjackPrefs(p.prefs?.blackjack),
      },
      settings: normalizePlayerSettings(p.settings),
      casino: normalizeCasino(p.casino, finished),
    });
  }
  const active = profiles.some((p) => p.id === r.activeProfileId) ? (r.activeProfileId as string) : (profiles[0]?.id ?? null);
  return { schemaVersion: 1, activeProfileId: active, profiles };
}
