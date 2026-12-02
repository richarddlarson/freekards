/**
 * Gin Rummy and Rummy 500 (spec 18): the 2-player setup screen and starting a game.
 */
import { blackjack, casino, poker, profile, Rng, solitaire, type Difficulty, type dialogue, type hearts } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { coinBadge } from '../profile-screens.js';
import { activeProfile, activeSettings, REGULARS, replaceProfile, settleRegulars } from '../profiles.js';
import { clearTable, demoFrom, guestProfile, menu, showTable, stage, type Demo } from '../app.js';
import { portraitBadge, rulesButton, STAKES_LABELS } from './common.js';
import { GinTable, type GinGameResult } from '../table/gin-table.js';
import { Rummy500Table, type Rummy500GameResult } from '../table/rummy500-table.js';

type CharacterDef = dialogue.CharacterDef;

/** Setup for a 2-player game (Gin Rummy, Rummy 500; spec 18 §4.1): difficulty and one opponent (or Random). */
export function showTwoPlayerSetup(
  stage: Stage,
  game: 'gin' | 'rummy500',
  initial: profile.TwoPlayerPrefs,
  actions: { start(s: profile.TwoPlayerPrefs): void; back(): void },
): void {
  stage.clear();
  const s: profile.TwoPlayerPrefs = { ...initial };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel');
  panel.append(h('h2', 'setup-title', game === 'gin' ? 'Gin Rummy' : 'Rummy 500'));
  panel.append(choiceRow<Difficulty>('Difficulty', [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], s.difficulty, (v) => (s.difficulty = v)));

  const row = h('div', 'setup-row');
  const random = h('button', 'choice', 'Random');
  const hint = h('span', 'setup-hint', '');
  const head = h('div', 'opponents-head');
  head.append(h('div', 'setup-label', 'Opponent'), random, hint);
  const grid = h('div', 'opponent-grid');
  const tiles = new Map<string, HTMLElement>();
  for (const c of CHARACTERS) {
    const tile = h('button', 'opponent-tile');
    const text = h('div', 'opponent-text');
    text.append(h('div', 'opponent-name', c.nickname), h('div', 'opponent-full', c.name), h('div', 'opponent-tagline', c.tagline));
    tile.append(portraitBadge(c, 'portrait-face small'), text, h('div', 'seat-badge'));
    onTap(tile, () => {
      s.opponent = s.opponent === c.id ? null : c.id;
      refresh();
    });
    tiles.set(c.id, tile);
    grid.append(tile);
  }
  onTap(random, () => {
    s.opponent = null;
    refresh();
  });
  row.append(head, grid);
  panel.append(row);

  const buttons = h('div', 'dialog-buttons');
  const back = h('button', 'big-button secondary', 'Back');
  const start = h('button', 'big-button', 'Deal!');
  onTap(back, actions.back);
  onTap(start, () => actions.start(s));
  buttons.append(back, rulesButton(screen, game), start);
  panel.append(buttons);

  function refresh(): void {
    random.classList.toggle('selected', s.opponent === null);
    for (const [id, tile] of tiles) {
      tile.classList.toggle('selected', id === s.opponent);
      tile.querySelector('.seat-badge')!.textContent = id === s.opponent ? 'Opponent' : '';
    }
    hint.textContent = s.opponent === null ? 'A random opponent' : 'Ready!';
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}


const guestTwoPlayerPrefs: Record<TwoPlayerGame, profile.TwoPlayerPrefs> = {
  gin: { ...profile.DEFAULT_TWO_PLAYER_PREFS },
  rummy500: { ...profile.DEFAULT_TWO_PLAYER_PREFS },
};
export type TwoPlayerGame = 'gin' | 'rummy500';

function twoPlayerPrefs(game: TwoPlayerGame): profile.TwoPlayerPrefs {
  return activeProfile()?.prefs[game] ?? guestTwoPlayerPrefs[game];
}

export function twoPlayerSetup(game: TwoPlayerGame): void {
  showTwoPlayerSetup(stage, game, twoPlayerPrefs(game), {
    back: menu,
    start: (s) => {
      const cur = activeProfile();
      if (cur) replaceProfile({ ...cur, prefs: { ...cur.prefs, [game]: s } });
      else guestTwoPlayerPrefs[game] = s;
      playTwoPlayer(game, s);
    },
  });
}

/** The chosen opponent, or one at random. */
function pickOpponent(prefs: profile.TwoPlayerPrefs, seed: number): dialogue.CharacterDef {
  return (prefs.opponent ? characterById(prefs.opponent) : undefined) ?? new Rng(seed ^ 0x2a2a).pick(CHARACTERS);
}

function recordGin(prefs: profile.TwoPlayerPrefs, opponent: string, g: GinGameResult): ReturnType<typeof profile.recordGinGame> | null {
  const p = activeProfile();
  if (!p) return null;
  const r = profile.recordGinGame(p, { ...g, difficulty: prefs.difficulty }, new Date().toISOString());
  replaceProfile(r.profile);
  settleRegulars(casino.twoPlayerCredits(g.won, opponent, prefs.difficulty));
  return { ...r, profile: activeProfile()! };
}

function recordRummy500(prefs: profile.TwoPlayerPrefs, opponent: string, g: Rummy500GameResult): ReturnType<typeof profile.recordRummy500Game> | null {
  const p = activeProfile();
  if (!p) return null;
  const r = profile.recordRummy500Game(p, { ...g, difficulty: prefs.difficulty }, new Date().toISOString());
  replaceProfile(r.profile);
  settleRegulars(casino.twoPlayerCredits(g.won, opponent, prefs.difficulty));
  return { ...r, profile: activeProfile()! };
}

export function playTwoPlayer(game: TwoPlayerGame, prefs: profile.TwoPlayerPrefs, demo: Demo = {}): void {
  clearTable();
  const seed = demo.seed ?? (Date.now() >>> 0);
  const opponent = pickOpponent(prefs, seed);
  const common = {
    difficulty: prefs.difficulty,
    opponents: [opponent],
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    onExit: (next: 'menu' | 'again') => (next === 'again' ? playTwoPlayer(game, prefs) : menu()),
  };
  const t =
    game === 'gin'
      ? new GinTable(stage, { ...common, onGameFinished: (g) => (demo.autoplay && !demo.record ? null : recordGin(prefs, opponent.id, g)) })
      : new Rummy500Table(stage, { ...common, onGameFinished: (g) => (demo.autoplay && !demo.record ? null : recordRummy500(prefs, opponent.id, g)) });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  for (const game of ['gin', 'rummy500'] as const) {
    if (hash.has(`${game}-setup`)) return (twoPlayerSetup(game), true);
    if (hash.has(game)) return (playTwoPlayer(game, twoPlayerPrefs(game), demoFrom(hash)), true);
  }
  return false;
}
