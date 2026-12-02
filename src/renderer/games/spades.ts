/**
 * Spades (spec 17): setup screen and starting a game.
 */
import { blackjack, casino, poker, profile, Rng, solitaire, type Difficulty, type dialogue, type hearts } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { coinBadge } from '../profile-screens.js';
import { activeProfile, activeSettings, REGULARS, replaceProfile, settleRegulars } from '../profiles.js';
import { clearTable, demoFrom, guestProfile, menu, showTable, stage, type Demo } from '../app.js';
import { portraitBadge, rulesButton, STAKES_LABELS } from './common.js';
import { SpadesTable, type SpadesGameResult } from '../table/spades-table.js';

type CharacterDef = dialogue.CharacterDef;

const SPADES_SEAT_LABELS = ['Partner', 'West', 'East'];

/** Spades setup (spec 17 §8): game length, difficulty, and partner + opponents (North, West, East). */
export function showSpadesSetup(
  stage: Stage,
  initial: profile.SpadesPrefs,
  actions: { start(s: profile.SpadesPrefs): void; back(): void },
): void {
  stage.clear();
  const s: profile.SpadesPrefs = { ...initial, players: initial.players ? [...initial.players] : null };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel');
  panel.append(h('h2', 'setup-title', 'Spades'));
  panel.append(
    choiceRow<'300' | '500'>('Game to', [['300', '300 points'], ['500', '500 points']], String(s.targetScore) as '300' | '500', (v) => (s.targetScore = v === '500' ? 500 : 300)),
    choiceRow<Difficulty>('Difficulty', [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], s.difficulty, (v) => (s.difficulty = v)),
  );

  const row = h('div', 'setup-row');
  const label = h('div', 'setup-label', 'Partner and opponents');
  const random = h('button', 'choice', 'Random');
  const hint = h('span', 'setup-hint', '');
  const head = h('div', 'opponents-head');
  head.append(label, random, hint);
  const grid = h('div', 'opponent-grid');
  const tiles = new Map<string, HTMLElement>();
  for (const c of CHARACTERS) {
    const tile = h('button', 'opponent-tile');
    const text = h('div', 'opponent-text');
    text.append(h('div', 'opponent-name', c.nickname), h('div', 'opponent-full', c.name), h('div', 'opponent-tagline', c.tagline));
    tile.append(portraitBadge(c, 'portrait-face small'), text, h('div', 'seat-badge'));
    onTap(tile, () => {
      const chosen = s.players ?? [];
      if (chosen.includes(c.id)) s.players = chosen.filter((x) => x !== c.id);
      else if (chosen.length < 3) s.players = [...chosen, c.id];
      else return;
      refresh();
    });
    tiles.set(c.id, tile);
    grid.append(tile);
  }
  onTap(random, () => {
    s.players = null;
    refresh();
  });
  row.append(head, grid);
  panel.append(row);

  const buttons = h('div', 'dialog-buttons');
  const back = h('button', 'big-button secondary', 'Back');
  const start = h('button', 'big-button', 'Deal!');
  onTap(back, actions.back);
  onTap(start, () => {
    if (s.players === null || s.players.length === 3) actions.start(s);
  });
  buttons.append(back, rulesButton(screen, 'spades'), start);
  panel.append(buttons);

  function refresh(): void {
    random.classList.toggle('selected', s.players === null);
    const chosen = s.players ?? [];
    for (const [id, tile] of tiles) {
      const i = chosen.indexOf(id);
      tile.classList.toggle('selected', i >= 0);
      tile.querySelector('.seat-badge')!.textContent = i >= 0 ? SPADES_SEAT_LABELS[i]! : '';
    }
    const next = SPADES_SEAT_LABELS[chosen.length];
    hint.textContent = s.players === null ? 'A random partner and opponents' : chosen.length === 3 ? 'Ready!' : `Pick your ${next === 'Partner' ? 'partner' : `${next} opponent`}`;
    start.disabled = s.players !== null && chosen.length !== 3;
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}


/** Spades choices when no profile is active (browser preview); profiles keep their own (spec 15 §2). */
let guestSpadesPrefs: profile.SpadesPrefs = { ...profile.DEFAULT_SPADES_PREFS };

function spadesPrefs(): profile.SpadesPrefs {
  return activeProfile()?.prefs.spades ?? guestSpadesPrefs;
}

export function spadesSetup(): void {
  showSpadesSetup(stage, spadesPrefs(), {
    back: menu,
    start: (s) => {
      const cur = activeProfile();
      if (cur) replaceProfile({ ...cur, prefs: { ...cur.prefs, spades: s } });
      else guestSpadesPrefs = s;
      playSpades(s);
    },
  });
}

/** Partner (North), West, East: the chosen characters, or three at random. */
function pickSpadesPlayers(prefs: profile.SpadesPrefs, seed: number): dialogue.CharacterDef[] {
  const chosen = prefs.players?.map((id) => characterById(id)).filter((c): c is dialogue.CharacterDef => !!c);
  const [north, west, east] = chosen && chosen.length === 3 ? chosen : new Rng(seed ^ 0x5ade).shuffle(CHARACTERS).slice(0, 3);
  return [west!, north!, east!];
}

function recordSpades(prefs: profile.SpadesPrefs, players: readonly dialogue.CharacterDef[], g: SpadesGameResult): ReturnType<typeof profile.recordSpadesGame> | null {
  const p = activeProfile();
  if (!p) return null;
  const r = profile.recordSpadesGame(p, { ...g, difficulty: prefs.difficulty }, new Date().toISOString());
  replaceProfile(r.profile);
  // Players are West, North (partner), East.
  settleRegulars(casino.spadesCredits(g.won, players[1]!.id, [players[0]!.id, players[2]!.id], prefs.difficulty));
  return { ...r, profile: activeProfile()! };
}

export function playSpades(prefs: profile.SpadesPrefs, demo: { seed?: number; autoplay?: boolean; speed?: number; record?: boolean } = {}): void {
  clearTable();
  const seed = demo.seed ?? (Date.now() >>> 0);
  const players = pickSpadesPlayers(prefs, seed);
  const t = new SpadesTable(stage, {
    targetScore: prefs.targetScore,
    difficulty: prefs.difficulty,
    opponents: players,
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    onGameFinished: (g) => (demo.autoplay && !demo.record ? null : recordSpades(prefs, players, g)),
    onExit: (next) => (next === 'again' ? playSpades(prefs) : menu()),
  });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  if (hash.has('spades-setup')) return (spadesSetup(), true);
  if (hash.has('spades')) {
    const target = hash.get('target') === '500' ? 500 : 300;
    playSpades({ ...spadesPrefs(), targetScore: target }, demoFrom(hash));
    return true;
  }
  return false;
}
