/**
 * Kings Corners (spec 21): setup screen and starting a game.
 */
import { casino, profile, Rng, type Difficulty, type dialogue } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { activeProfile, activeSettings, replaceProfile, settleRegulars } from '../profiles.js';
import { clearTable, demoFrom, menu, showTable, stage, type Demo } from '../app.js';
import { portraitBadge, rulesButton } from './common.js';
import { KingsTable, type KingsGameResult } from '../table/kings-table.js';

const KINGS_SEAT_NAMES: Record<2 | 3 | 4, string[]> = { 2: ['Opponent'], 3: ['West', 'East'], 4: ['West', 'North', 'East'] };

/**
 * Kings Corners setup (spec 21 §6.1): players, game length, the two rule options (D-113), difficulty,
 * and the opponents (as many as the player count needs, or Random).
 */
export function showKingsSetup(
  stage: Stage,
  initial: profile.KingsPrefs,
  actions: { start(s: profile.KingsPrefs): void; back(): void },
): void {
  stage.clear();
  const s: profile.KingsPrefs = { ...initial, opponents: initial.opponents ? [...initial.opponents] : null };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel kings-setup');
  panel.append(h('h2', 'setup-title', 'Kings Corners'));
  const ruleNote = h('div', 'setup-note');
  // Only for Draw: End of turn (D-138): whether a player who played a card may skip the draw.
  const afterPlaying = choiceRow<'optional' | 'required'>(
    'Draw after playing',
    [
      ['optional', 'Optional'],
      ['required', 'Required'],
    ],
    s.mustDraw ? 'required' : 'optional',
    (v) => {
      s.mustDraw = v === 'required';
      showRuleNote();
    },
  );
  afterPlaying.hidden = s.draw !== 'end';
  const showRuleNote = () => {
    const draw =
      s.draw === 'start'
        ? 'Draw one card to start your turn, play what you like, then end your turn.'
        : s.mustDraw
          ? 'Play as many cards as you like, then draw one card to end your turn.'
          : 'Play as many cards as you like, then end your turn. You only have to draw a card if you played none.';
    ruleNote.textContent = `${draw} ${s.mustPlay ? 'Every card that can be played must be played.' : 'You may hold back cards that could be played.'}`;
  };
  panel.append(
    choiceRow<'2' | '3' | '4'>(
      'Players',
      [
        ['2', '2'],
        ['3', '3'],
        ['4', '4'],
      ],
      String(s.players) as '2' | '3' | '4',
      (v) => {
        s.players = Number(v) as 2 | 3 | 4;
        if (s.opponents && s.opponents.length > s.players - 1) s.opponents = s.opponents.slice(0, s.players - 1);
        refresh();
      },
    ),
    choiceRow<'25' | '50' | 'one'>(
      'Game to',
      [
        ['25', '25 points'],
        ['50', '50 points'],
        ['one', 'One hand'],
      ],
      s.targetScore === null ? 'one' : (String(s.targetScore) as '25' | '50'),
      (v) => {
        s.targetScore = v === 'one' ? null : v === '50' ? 50 : 25;
      },
    ),
    choiceRow<'end' | 'start'>(
      'Draw',
      [
        ['end', 'End of turn'],
        ['start', 'Start of turn'],
      ],
      s.draw,
      (v) => {
        s.draw = v;
        afterPlaying.hidden = v !== 'end';
        showRuleNote();
      },
    ),
    afterPlaying,
    choiceRow<'optional' | 'must'>(
      'Playable cards',
      [
        ['optional', 'Optional'],
        ['must', 'Must be played'],
      ],
      s.mustPlay ? 'must' : 'optional',
      (v) => {
        s.mustPlay = v === 'must';
        showRuleNote();
      },
    ),
    ruleNote,
    choiceRow<Difficulty>(
      'Difficulty',
      [
        ['easy', 'Easy'],
        ['medium', 'Medium'],
        ['hard', 'Hard'],
      ],
      s.difficulty,
      (v) => (s.difficulty = v),
    ),
  );
  showRuleNote();

  const row = h('div', 'setup-row');
  const label = h('div', 'setup-label', 'Opponents');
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
      const chosen = s.opponents ?? [];
      const need = s.players - 1;
      if (chosen.includes(c.id)) s.opponents = chosen.filter((x) => x !== c.id);
      else if (need === 1) s.opponents = [c.id];
      else if (chosen.length < need) s.opponents = [...chosen, c.id];
      else return;
      if (s.opponents.length === 0) s.opponents = null;
      refresh();
    });
    tiles.set(c.id, tile);
    grid.append(tile);
  }
  onTap(random, () => {
    s.opponents = null;
    refresh();
  });
  row.append(head, grid);
  panel.append(row);

  const buttons = h('div', 'dialog-buttons');
  const back = h('button', 'big-button secondary', 'Back');
  const start = h('button', 'big-button', 'Deal!');
  onTap(back, actions.back);
  onTap(start, () => {
    if (!start.disabled) actions.start(s);
  });
  buttons.append(back, rulesButton(screen, 'kings-corners'), start);
  panel.append(buttons);

  function refresh(): void {
    const need = s.players - 1;
    const names = KINGS_SEAT_NAMES[s.players];
    random.classList.toggle('selected', s.opponents === null);
    const chosen = s.opponents ?? [];
    for (const [id, tile] of tiles) {
      const i = chosen.indexOf(id);
      tile.classList.toggle('selected', i >= 0);
      tile.querySelector('.seat-badge')!.textContent = i >= 0 ? names[i]! : '';
    }
    const n = need === 1 ? 'A random opponent' : `${need === 2 ? 'Two' : 'Three'} random opponents`;
    hint.textContent = s.opponents === null ? n : chosen.length === need ? 'Ready!' : `Pick ${need - chosen.length} more`;
    start.disabled = s.opponents !== null && chosen.length !== need;
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}

// ------------------------------------------------------------------ Kings Corners (spec 21)

let guestKingsPrefs: profile.KingsPrefs = { ...profile.DEFAULT_KINGS_PREFS };

function kingsPrefs(): profile.KingsPrefs {
  return activeProfile()?.prefs.kingsCorners ?? guestKingsPrefs;
}

export function kingsSetup(): void {
  showKingsSetup(stage, kingsPrefs(), {
    back: menu,
    start: (s) => {
      const cur = activeProfile();
      if (cur) replaceProfile({ ...cur, prefs: { ...cur.prefs, kingsCorners: s } });
      else guestKingsPrefs = s;
      playKings(s);
    },
  });
}

/** The chosen opponents in seat order, or as many as the game needs at random. */
function pickKingsOpponents(prefs: profile.KingsPrefs, seed: number): dialogue.CharacterDef[] {
  const need = prefs.players - 1;
  const chosen = prefs.opponents?.map((id) => characterById(id)).filter((c): c is dialogue.CharacterDef => !!c);
  if (chosen && chosen.length === need) return chosen;
  return new Rng(seed ^ 0x6c6b).shuffle(CHARACTERS).slice(0, need);
}

function recordKings(
  prefs: profile.KingsPrefs,
  opponents: readonly dialogue.CharacterDef[],
  g: KingsGameResult,
): ReturnType<typeof profile.recordKingsGame> | null {
  const p = activeProfile();
  if (!p) return null;
  const r = profile.recordKingsGame(
    p,
    { ...g, players: prefs.players, targetScore: prefs.targetScore, difficulty: prefs.difficulty },
    new Date().toISOString(),
  );
  replaceProfile(r.profile);
  settleRegulars(
    casino.kingsCredits(
      g.finalScores,
      opponents.map((c) => c.id),
      prefs.targetScore,
      prefs.difficulty,
    ),
  );
  return { ...r, profile: activeProfile()! };
}

export function playKings(prefs: profile.KingsPrefs, demo: Demo = {}): void {
  clearTable();
  const seed = demo.seed ?? Date.now() >>> 0;
  const opponents = pickKingsOpponents(prefs, seed);
  const t = new KingsTable(stage, {
    players: prefs.players,
    targetScore: prefs.targetScore,
    draw: prefs.draw,
    mustPlay: prefs.mustPlay,
    mustDraw: prefs.mustDraw,
    difficulty: prefs.difficulty,
    opponents,
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    onGameFinished: (g) => (demo.autoplay && !demo.record ? null : recordKings(prefs, opponents, g)),
    onExit: (next) => (next === 'again' ? playKings(prefs) : menu()),
  });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  if (hash.has('kings-setup')) {
    kingsSetup();
    return true;
  }
  if (hash.has('kings')) {
    const players = Number(hash.get('players') ?? 4);
    const target = hash.get('target');
    playKings(
      {
        ...kingsPrefs(),
        players: players === 2 || players === 3 ? players : 4,
        targetScore: target === 'one' ? null : target === '50' ? 50 : 25,
        draw: hash.get('draw') === 'start' ? 'start' : 'end',
        mustPlay: hash.has('must'),
        mustDraw: hash.has('mustdraw'),
        opponents: null,
      },
      demoFrom(hash),
    );
    return true;
  }
  return false;
}
