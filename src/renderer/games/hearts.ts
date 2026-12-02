/**
 * Hearts (spec 06, spec 12): setup screen and starting a game.
 */
import { casino, profile, Rng, type Difficulty, type dialogue, type hearts } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { activeProfile, activeSettings, replaceProfile, settleRegulars } from '../profiles.js';
import { clearTable, demoFrom, menu, showTable, stage } from '../app.js';
import { portraitBadge, rulesButton } from './common.js';
import { loadSettings, saveSettings, type Settings } from '../settings.js';
import { HeartsTable, type HeartsGameResult } from '../table/hearts-table.js';

const SEAT_LABELS = ['West', 'North', 'East'];

/** Hearts setup: rule set, difficulty, and opponents (D-008, D-010). */
export function showHeartsSetup(stage: Stage, initial: Settings, actions: { start(s: Settings): void; back(): void }): void {
  stage.clear();
  const s: Settings = { ...initial, opponents: initial.opponents ? [...initial.opponents] : null };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel');
  panel.append(h('h2', 'setup-title', 'Hearts'));
  panel.append(
    choiceRow<hearts.HeartsRuleSet>(
      'Rules',
      [
        ['standard', 'Standard'],
        ['jack-of-diamonds', 'Jack of Diamonds −10'],
      ],
      s.ruleSet,
      (v) => (s.ruleSet = v),
    ),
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

  const oppRow = h('div', 'setup-row');
  const oppHead = h('div', 'setup-label', 'Opponents');
  const random = h('button', 'choice', 'Random');
  const hint = h('span', 'setup-hint', '');
  const head = h('div', 'opponents-head');
  head.append(oppHead, random, hint);
  const grid = h('div', 'opponent-grid');
  const tiles = new Map<string, HTMLElement>();
  for (const c of CHARACTERS) {
    const tile = h('button', 'opponent-tile');
    const text = h('div', 'opponent-text');
    text.append(h('div', 'opponent-name', c.nickname), h('div', 'opponent-full', c.name), h('div', 'opponent-tagline', c.tagline));
    const badge = h('div', 'seat-badge');
    tile.append(portraitBadge(c, 'portrait-face small'), text, badge);
    onTap(tile, () => {
      const chosen = s.opponents ?? [];
      if (chosen.includes(c.id)) s.opponents = chosen.filter((x) => x !== c.id);
      else if (chosen.length < 3) s.opponents = [...chosen, c.id];
      else return;
      refresh();
    });
    tiles.set(c.id, tile);
    grid.append(tile);
  }
  onTap(random, () => {
    s.opponents = null;
    refresh();
  });
  oppRow.append(head, grid);
  panel.append(oppRow);

  const buttons = h('div', 'dialog-buttons');
  const back = h('button', 'big-button secondary', 'Back');
  const start = h('button', 'big-button', 'Deal!');
  onTap(back, actions.back);
  onTap(start, () => {
    if (s.opponents === null || s.opponents.length === 3) actions.start(s);
  });
  buttons.append(back, rulesButton(screen, 'hearts'), start);
  panel.append(buttons);

  function refresh(): void {
    random.classList.toggle('selected', s.opponents === null);
    const chosen = s.opponents ?? [];
    for (const [id, tile] of tiles) {
      const i = chosen.indexOf(id);
      tile.classList.toggle('selected', i >= 0);
      tile.querySelector('.seat-badge')!.textContent = i >= 0 ? SEAT_LABELS[i]! : '';
    }
    hint.textContent = s.opponents === null ? 'Three random opponents' : `Pick ${3 - chosen.length} more${chosen.length === 3 ? '' : ''}`;
    if (chosen.length === 3) hint.textContent = 'Ready!';
    start.disabled = s.opponents !== null && chosen.length !== 3;
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}

function pickHeartsOpponents(settings: Settings, seed: number): dialogue.CharacterDef[] {
  const chosen = settings.opponents?.map((id) => characterById(id)).filter((c): c is dialogue.CharacterDef => !!c);
  if (chosen && chosen.length === 3) return chosen;
  return new Rng(seed ^ 0x0ff0).shuffle(CHARACTERS).slice(0, 3);
}

export function heartsSetup(): void {
  const p = activeProfile();
  const initial: Settings = { ...loadSettings(), ...(p ? p.prefs.hearts : {}) };
  showHeartsSetup(stage, initial, {
    back: menu,
    start: (s) => {
      const cur = activeProfile();
      if (cur)
        replaceProfile({
          ...cur,
          prefs: { ...cur.prefs, hearts: { difficulty: s.difficulty, ruleSet: s.ruleSet, opponents: s.opponents } },
        });
      else saveSettings(s);
      playHearts(s);
    },
  });
}

/** Record a finished game for the active player and return the award to show (D-050). */
function recordHearts(
  settings: Settings,
  opponents: readonly dialogue.CharacterDef[],
  g: HeartsGameResult,
): ReturnType<typeof profile.recordHeartsGame> | null {
  const p = activeProfile();
  if (!p) return null;
  const r = profile.recordHeartsGame(p, { ...g, difficulty: settings.difficulty }, new Date().toISOString());
  replaceProfile(r.profile);
  settleRegulars(
    casino.heartsCredits(
      g.finalScores,
      opponents.map((c) => c.id),
      settings.difficulty,
    ),
  );
  return { ...r, profile: activeProfile()! };
}

export function playHearts(settings: Settings, demo: { seed?: number; autoplay?: boolean; speed?: number; record?: boolean } = {}): void {
  clearTable();
  const seed = demo.seed ?? Date.now() >>> 0;
  const opponents = pickHeartsOpponents(settings, seed);
  const t = new HeartsTable(stage, {
    ruleSet: settings.ruleSet,
    difficulty: settings.difficulty,
    opponents,
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    // A computer-played demo game never counts for the player, unless explicitly asked (screenshots).
    onGameFinished: (g) => (demo.autoplay && !demo.record ? null : recordHearts(settings, opponents, g)),
    onExit: (next) => (next === 'again' ? playHearts(settings) : menu()),
  });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  if (hash.has('setup')) {
    heartsSetup();
    return true;
  }
  if (!hash.has('hearts')) return false;
  playHearts({ ...loadSettings(), ...(activeProfile()?.prefs.hearts ?? {}) }, demoFrom(hash));
  return true;
}
