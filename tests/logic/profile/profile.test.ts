import { describe, expect, it } from 'vitest';
import { SOLITAIRE_WIN_COINS } from '../../../src/logic/solitaire/coins.js';
import {
  LEDGER_MAX,
  NAME_MAX,
  WELCOME_COINS,
  cleanName,
  createProfile,
  heartsPayout,
  heartsPlaces,
  normalizeProfilesFile,
  recordHeartsGame,
  winRate,
  recordSolitaireGame,
} from '../../../src/logic/profile/profile.js';

const NOW = '2026-11-24T12:00:00.000Z';

describe('profiles', () => {
  it('creates a profile with the welcome bonus in the ledger', () => {
    const p = createProfile('  Mary   Ann ', 'id1', NOW);
    expect(p.name).toBe('Mary Ann');
    expect(p.coins).toBe(WELCOME_COINS);
    expect(p.ledger).toEqual([{ at: NOW, amount: 500, reason: 'Welcome bonus' }]);
    expect(p.stats.hearts.gamesPlayed).toBe(0);
  });

  it('rejects empty names and caps long ones', () => {
    expect(cleanName('   ')).toBeNull();
    expect(() => createProfile(' ', 'x', NOW)).toThrow();
    expect(cleanName('x'.repeat(50))).toHaveLength(NAME_MAX);
  });
});

describe('Hearts placing and payout (D-050)', () => {
  it('ranks lower scores first and shares tied places', () => {
    expect(heartsPlaces([40, 101, 12, 66])).toEqual([2, 4, 1, 3]);
    expect(heartsPlaces([30, 30, 10, 99])).toEqual([2, 2, 1, 4]);
  });

  it('pays placing × difficulty plus moon bonuses', () => {
    expect(heartsPayout(1, 'easy', 0).total).toBe(100);
    expect(heartsPayout(1, 'medium', 0).total).toBe(150);
    expect(heartsPayout(1, 'hard', 0).total).toBe(200);
    expect(heartsPayout(2, 'medium', 0).total).toBe(60);
    expect(heartsPayout(3, 'medium', 0).total).toBe(23); // 22.5 rounds up
    expect(heartsPayout(4, 'hard', 0).total).toBe(10);
    expect(heartsPayout(2, 'hard', 2).total).toBe(80 + 50);
  });
});

describe('recording a Hearts game', () => {
  it('updates stats, streaks, coins, and the ledger', () => {
    let p = createProfile('Ann', 'a', NOW);
    const win = { finalScores: [20, 104, 55, 70], handsPlayed: 9, moonsShot: 1, queensTaken: 2, difficulty: 'hard' as const };
    const r1 = recordHeartsGame(p, win, NOW);
    p = r1.profile;
    expect(r1.payout.total).toBe(200 + 25);
    expect(p.coins).toBe(500 + 225);
    expect(p.ledger[0]).toEqual({ at: NOW, amount: 225, reason: 'Hearts: 1st place (Hard) + 1 moon' });
    expect(p.stats.hearts).toMatchObject({
      gamesPlayed: 1,
      gamesWon: 1,
      placings: [1, 0, 0, 0],
      handsPlayed: 9,
      moonsShot: 1,
      queensTaken: 2,
      bestScore: 20,
      worstScore: 20,
      currentWinStreak: 1,
      bestWinStreak: 1,
      coinsEarned: 225,
    });

    p = recordHeartsGame(p, { ...win, moonsShot: 0, finalScores: [20, 10, 30, 101] }, NOW).profile;
    p = recordHeartsGame(p, { ...win, moonsShot: 0, finalScores: [5, 10, 30, 101] }, NOW).profile;
    expect(p.stats.hearts).toMatchObject({
      gamesPlayed: 3,
      gamesWon: 2,
      placings: [2, 1, 0, 0],
      currentWinStreak: 1,
      bestWinStreak: 1,
      bestScore: 5,
    });
    expect(winRate(p.stats.hearts)).toBeCloseTo(2 / 3);
  });

  it('never mutates its input and caps the ledger', () => {
    const p0 = createProfile('Ann', 'a', NOW);
    const frozen = JSON.stringify(p0);
    let p = p0;
    for (let i = 0; i < LEDGER_MAX + 10; i++) {
      p = recordHeartsGame(p, { finalScores: [1, 2, 3, 4], handsPlayed: 1, moonsShot: 0, queensTaken: 0, difficulty: 'easy' }, NOW).profile;
    }
    expect(JSON.stringify(p0)).toBe(frozen);
    expect(p.ledger).toHaveLength(LEDGER_MAX);
    expect(p.coins).toBe(500 + 100 * (LEDGER_MAX + 10));
  });
});

describe('loading profiles from disk', () => {
  it('repairs bad data instead of crashing', () => {
    expect(normalizeProfilesFile(null).profiles).toEqual([]);
    const f = normalizeProfilesFile({
      activeProfileId: 'missing',
      profiles: [
        { id: 'a', name: 'Ann', coins: -5 },
        { id: 'b', name: '' },
        { name: 'no id' },
        { id: 'c', name: 'Cy', coins: 12.7, stats: { hearts: { gamesWon: 3 } } },
      ],
    });
    expect(f.profiles.map((p) => p.id)).toEqual(['a', 'c']);
    expect(f.activeProfileId).toBe('a');
    expect(f.profiles[0]!.coins).toBe(0);
    expect(f.profiles[1]!.coins).toBe(12);
    expect(f.profiles[1]!.stats.hearts.gamesWon).toBe(3);
    expect(f.profiles[1]!.stats.hearts.gamesPlayed).toBe(0);
  });
});

describe('Spades stats and payout (D-073)', () => {
  it('pays win or loss × difficulty plus Nil bonuses', async () => {
    const { spadesPayout } = await import('../../../src/logic/profile/profile.js');
    expect(spadesPayout(true, 'easy', 0).total).toBe(80);
    expect(spadesPayout(true, 'medium', 1).total).toBe(145);
    expect(spadesPayout(false, 'hard', 0).total).toBe(20);
  });

  it('records a game, streaks, and a ledger entry', async () => {
    const { recordSpadesGame } = await import('../../../src/logic/profile/profile.js');
    const p0 = createProfile('Ann', 'a', NOW);
    const g = {
      won: true,
      teamScore: 312,
      handsPlayed: 8,
      contractsBid: 8,
      contractsMade: 7,
      nilsBid: 1,
      nilsMade: 1,
      difficulty: 'medium' as const,
    };
    const r1 = recordSpadesGame(p0, g, NOW);
    expect(r1.profile.stats.spades).toMatchObject({
      gamesPlayed: 1,
      gamesWon: 1,
      currentWinStreak: 1,
      bestScore: 312,
      nilsMade: 1,
      coinsEarned: 145,
    });
    expect(r1.profile.coins).toBe(WELCOME_COINS + 145);
    expect(r1.profile.ledger[0]!.reason).toBe('Spades: won (Medium) + 1 Nil');
    const r2 = recordSpadesGame(r1.profile, { ...g, won: false, teamScore: 150, nilsMade: 0 }, NOW);
    expect(r2.profile.stats.spades).toMatchObject({ gamesPlayed: 2, gamesWon: 1, currentWinStreak: 0, bestWinStreak: 1, bestScore: 312 });
    expect(r2.profile.stats.hearts.gamesPlayed).toBe(0);
  });

  it('repairs profiles saved before Spades existed', () => {
    const p = createProfile('Old', 'o', NOW) as unknown as Record<string, unknown>;
    const old = { ...p, stats: { hearts: (p as { stats: { hearts: unknown } }).stats.hearts }, prefs: { hearts: { difficulty: 'hard' } } };
    const f = normalizeProfilesFile({ schemaVersion: 1, activeProfileId: 'o', profiles: [old] });
    expect(f.profiles[0]!.stats.spades.gamesPlayed).toBe(0);
    expect(f.profiles[0]!.prefs.spades).toEqual({ difficulty: 'medium', targetScore: 300, players: null });
    expect(f.profiles[0]!.prefs.hearts.difficulty).toBe('hard');
  });
});

describe('Gin Rummy and Rummy 500 stats and payout (D-079)', () => {
  it('pays win or loss × difficulty, plus a bonus per gin', async () => {
    const { twoPlayerPayout } = await import('../../../src/logic/profile/profile.js');
    expect(twoPlayerPayout(true, 'easy').total).toBe(80);
    expect(twoPlayerPayout(true, 'medium', 2).total).toBe(120 + 50);
    expect(twoPlayerPayout(false, 'hard').total).toBe(20);
  });

  it('records Gin games', async () => {
    const { recordGinGame } = await import('../../../src/logic/profile/profile.js');
    const p0 = createProfile('Ann', 'a', NOW);
    const g = { won: true, finalTotal: 290, handsPlayed: 6, handsWon: 4, gins: 1, undercuts: 1, difficulty: 'hard' as const };
    const r1 = recordGinGame(p0, g, NOW);
    expect(r1.profile.stats.gin).toMatchObject({
      gamesPlayed: 1,
      gamesWon: 1,
      handsWon: 4,
      gins: 1,
      undercuts: 1,
      bestScore: 290,
      coinsEarned: 185,
    });
    expect(r1.profile.ledger[0]!.reason).toBe('Gin Rummy: won (Hard) + 1 gin');
    const r2 = recordGinGame(r1.profile, { ...g, won: false, finalTotal: 80, gins: 0 }, NOW);
    expect(r2.profile.stats.gin).toMatchObject({ gamesPlayed: 2, gamesWon: 1, currentWinStreak: 0, bestWinStreak: 1, bestScore: 290 });
  });

  it('records Rummy 500 games', async () => {
    const { recordRummy500Game } = await import('../../../src/logic/profile/profile.js');
    const p0 = createProfile('Ann', 'a', NOW);
    const r1 = recordRummy500Game(
      p0,
      { won: false, finalScore: 410, handsPlayed: 5, wentOut: 2, bestHand: 140, difficulty: 'medium' },
      NOW,
    );
    expect(r1.profile.stats.rummy500).toMatchObject({
      gamesPlayed: 1,
      gamesWon: 0,
      wentOut: 2,
      bestHand: 140,
      bestScore: 410,
      coinsEarned: 15,
    });
    expect(r1.profile.ledger[0]!.reason).toBe('Rummy 500: lost (Medium)');
    const r2 = recordRummy500Game(
      r1.profile,
      { won: true, finalScore: 520, handsPlayed: 4, wentOut: 3, bestHand: 90, difficulty: 'medium' },
      NOW,
    );
    expect(r2.profile.stats.rummy500).toMatchObject({ gamesPlayed: 2, gamesWon: 1, bestHand: 140, bestScore: 520, currentWinStreak: 1 });
  });

  it('repairs profiles saved before these games existed', () => {
    const p = createProfile('Old', 'o', NOW) as unknown as { stats: Record<string, unknown>; prefs: Record<string, unknown> };
    const old = {
      ...p,
      stats: { hearts: p.stats['hearts'], spades: p.stats['spades'] },
      prefs: { hearts: p.prefs['hearts'], spades: p.prefs['spades'] },
    };
    const f = normalizeProfilesFile({ schemaVersion: 1, activeProfileId: 'o', profiles: [old] });
    expect(f.profiles[0]!.stats.gin.gamesPlayed).toBe(0);
    expect(f.profiles[0]!.stats.rummy500.bestHand).toBeNull();
    expect(f.profiles[0]!.prefs.gin).toEqual({ difficulty: 'medium', opponent: null });
    expect(f.profiles[0]!.prefs.rummy500).toEqual({ difficulty: 'medium', opponent: null });
  });
});

describe('Solitaire stats and payout (spec 20 §9)', () => {
  const NOW2 = '2026-11-28T12:00:00.000Z';
  it('records a win per variant: streak, best time, fewest moves, and the win coins', () => {
    const p0 = createProfile('Sol', 's', NOW2);
    const a = recordSolitaireGame(p0, { variant: 'klondike-3', won: true, done: 52, total: 52, seconds: 300, moves: 140 }, NOW2);
    expect(a.payout.coins).toBe(SOLITAIRE_WIN_COINS['klondike-3']);
    expect(a.profile.coins).toBe(p0.coins + SOLITAIRE_WIN_COINS['klondike-3']);
    expect(a.profile.ledger[0]!.reason).toBe('Klondike (draw 3): won');
    expect(a.newBestTime).toBe(false); // the first win sets a time but isn't announced as a record
    const b = recordSolitaireGame(a.profile, { variant: 'klondike-3', won: true, done: 52, total: 52, seconds: 250, moves: 160 }, NOW2);
    expect(b.newBestTime).toBe(true);
    const k = b.profile.stats.solitaire['klondike-3'];
    expect(k).toMatchObject({ gamesPlayed: 2, gamesWon: 2, currentWinStreak: 2, bestWinStreak: 2, bestTime: 250, fewestMoves: 140 });
    expect(b.profile.stats.solitaire['klondike-1'].gamesPlayed).toBe(0);
  });

  it('a game not won pays a share for the cards cleared, ends the streak, and pays nothing for none', () => {
    const p0 = createProfile('Sol', 's', NOW2);
    const won = recordSolitaireGame(p0, { variant: 'golf', won: true, done: 35, total: 35, seconds: 90, moves: 40 }, NOW2).profile;
    const lost = recordSolitaireGame(won, { variant: 'golf', won: false, done: 14, total: 35, seconds: 60, moves: 20 }, NOW2);
    expect(lost.payout.coins).toBe(Math.round(SOLITAIRE_WIN_COINS.golf * 0.25 * 0.4));
    expect(lost.profile.ledger[0]!.reason).toBe('Golf: 14 of 35 cards cleared');
    expect(lost.profile.stats.solitaire.golf).toMatchObject({
      gamesPlayed: 2,
      gamesWon: 1,
      currentWinStreak: 0,
      bestWinStreak: 1,
      bestTime: 90,
    });
    const none = recordSolitaireGame(won, { variant: 'golf', won: false, done: 0, total: 35, seconds: 5, moves: 0 }, NOW2);
    expect(none.profile.coins).toBe(won.coins);
    expect(none.profile.ledger).toEqual(won.ledger);
  });

  it('older profiles load with empty solitaire stats and the default choices; bad choices are repaired', () => {
    const f = normalizeProfilesFile({
      profiles: [{ id: 'a', name: 'Ann', prefs: { solitaire: { game: 'mahjong', klondikeDraw: 2, spiderSuits: 4, commentator: 'dot' } } }],
    });
    const p = f.profiles[0]!;
    expect(p.stats.solitaire.freecell.gamesPlayed).toBe(0);
    expect(p.prefs.solitaire).toEqual({ game: 'klondike', klondikeDraw: 1, spiderSuits: 4, commentator: 'dot', highlightMatches: false });
  });

  it('keeps Highlight matches only when it is exactly true (D-108)', () => {
    const load = (v: unknown) =>
      normalizeProfilesFile({ profiles: [{ id: 'a', name: 'Ann', prefs: { solitaire: { highlightMatches: v } } }] }).profiles[0]!.prefs
        .solitaire.highlightMatches;
    expect(load(true)).toBe(true);
    expect(load(false)).toBe(false);
    expect(load('yes')).toBe(false);
    expect(load(undefined)).toBe(false);
  });
});

describe('Kings Corners stats and payout (D-116)', () => {
  it('pays by place and player count, × difficulty and game length, + 5 per hand out', async () => {
    const { kingsPayout } = await import('../../../src/logic/profile/profile.js');
    expect(kingsPayout(1, 4, 25, 'easy', 0).total).toBe(100);
    expect(kingsPayout(4, 4, 25, 'hard', 0).total).toBe(10);
    expect(kingsPayout(1, 3, 50, 'medium', 1).total).toBe(Math.round(80 * 1.5 * 1.5) + 5);
    expect(kingsPayout(2, 2, null, 'easy', 0).total).toBe(5);
    expect(kingsPayout(1, 2, 25, 'medium', 3)).toMatchObject({ placeCoins: 60, multiplier: 1.5, lengthFactor: 1, bonus: 15, total: 105 });
  });

  it('records games, streaks, hands out, Kings in corners, and the best score', async () => {
    const { recordKingsGame } = await import('../../../src/logic/profile/profile.js');
    const p0 = createProfile('Ann', 'a', NOW);
    const g = {
      finalScores: [12, 27, 18, 30],
      players: 4 as const,
      targetScore: 25 as const,
      difficulty: 'medium' as const,
      handsPlayed: 4,
      handsWon: 2,
      kingsCornered: 3,
    };
    const r1 = recordKingsGame(p0, g, NOW);
    expect(r1.payout.total).toBe(160);
    expect(r1.profile.coins).toBe(WELCOME_COINS + 160);
    expect(r1.profile.ledger[0]!.reason).toBe('Kings Corners: 1st place (Medium) + 2 hands out');
    const r2 = recordKingsGame(r1.profile, { ...g, finalScores: [20, 10, 26, 30], handsWon: 0, targetScore: null }, NOW);
    const s = r2.profile.stats.kingsCorners;
    expect(s).toMatchObject({
      gamesPlayed: 2,
      gamesWon: 1,
      currentWinStreak: 0,
      bestWinStreak: 1,
      handsPlayed: 8,
      handsWon: 2,
      kingsCornered: 6,
      bestScore: 12,
    });
    // A tie for the lowest score shares first place.
    expect(recordKingsGame(p0, { ...g, finalScores: [12, 12, 30, 40] }, NOW).profile.stats.kingsCorners.gamesWon).toBe(1);
  });

  it('gives older profiles empty stats and the default choices, and repairs bad ones', () => {
    const f = normalizeProfilesFile({
      profiles: [
        { id: 'a', name: 'Ann' },
        {
          id: 'b',
          name: 'Bo',
          prefs: {
            kingsCorners: { players: 7, targetScore: null, draw: 'start', mustPlay: true, opponents: ['gus', 'dot', 'chad', 'bernie'] },
          },
        },
      ],
    });
    expect(f.profiles[0]!.stats.kingsCorners.gamesPlayed).toBe(0);
    expect(f.profiles[0]!.prefs.kingsCorners).toEqual({
      difficulty: 'medium',
      players: 4,
      targetScore: 25,
      draw: 'end',
      mustPlay: false,
      mustDraw: false,
      opponents: null,
    });
    expect(f.profiles[1]!.prefs.kingsCorners).toEqual({
      difficulty: 'medium',
      players: 4,
      targetScore: null,
      draw: 'start',
      mustPlay: true,
      mustDraw: false,
      opponents: null,
    });
  });
});
