/**
 * Solitaire (spec 20): setup screen and starting a game.
 */
import { profile, Rng, solitaire } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { activeProfile, activeSettings, replaceProfile, settleRegulars } from '../profiles.js';
import { clearTable, demoFrom, menu, showTable, stage, type Demo } from '../app.js';
import { portraitBadge, rulesButton } from './common.js';
import { SolitaireTable, type SolitaireGameResult, type SolitaireRecord } from '../table/solitaire-table.js';

const SOLITAIRE_GAME_TEXT: Record<solitaire.SolitaireGame, [string, string]> = {
  klondike: ['Klondike', 'The classic. Build each suit up from Ace to King.'],
  freecell: ['FreeCell', 'Every card face up, and four free cells. Almost every deal can be won.'],
  spider: ['Spider', 'Two decks, ten columns. Build runs of one suit from King down to Ace.'],
  pyramid: ['Pyramid', 'Remove pairs of cards that add up to 13.'],
  golf: ['Golf', 'Clear the columns one card higher or lower at a time.'],
};

/**
 * Solitaire setup (spec 20 §8.1): the game, its option (Klondike draw, Spider suits), and who
 * watches. The commentator picker shows only when the Solitaire commentator setting is on.
 */
export function showSolitaireSetup(
  stage: Stage,
  initial: profile.SolitairePrefs,
  commentatorOn: boolean,
  actions: { start(s: profile.SolitairePrefs): void; back(): void },
): void {
  stage.clear();
  const s: profile.SolitairePrefs = { ...initial };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel solitaire-setup');
  panel.append(h('h2', 'setup-title', 'Solitaire'));
  const gameNote = h('div', 'setup-note');
  const optionSlot = h('div', 'setup-option');
  const rules = h('div', 'rules-slot');
  panel.append(
    choiceRow<solitaire.SolitaireGame>(
      'Game',
      solitaire.SOLITAIRE_GAMES.map((g) => [g, SOLITAIRE_GAME_TEXT[g][0]] as [solitaire.SolitaireGame, string]),
      s.game,
      (v) => {
        s.game = v;
        refresh();
      },
    ),
    gameNote,
    optionSlot,
  );

  // Help for casual play (D-108): the place a dragged card can go glows.
  const matchNote = h('div', 'setup-note');
  const showMatchNote = () =>
    (matchNote.textContent = s.highlightMatches
      ? 'While you drag a card, the card or place it can go on glows.'
      : 'Dragged cards get no help finding their place.');
  panel.append(
    choiceRow<'on' | 'off'>(
      'Highlight matches',
      [
        ['on', 'On'],
        ['off', 'Off'],
      ],
      s.highlightMatches ? 'on' : 'off',
      (v) => {
        s.highlightMatches = v === 'on';
        showMatchNote();
      },
    ),
    matchNote,
  );
  showMatchNote();

  if (commentatorOn) {
    const row = h('div', 'setup-row');
    const random = h('button', 'choice', 'Random');
    const hint = h('span', 'setup-hint', '');
    const head = h('div', 'opponents-head');
    head.append(h('div', 'setup-label', 'Keeping you company'), random, hint);
    const grid = h('div', 'opponent-grid');
    const tiles = new Map<string, HTMLElement>();
    for (const c of CHARACTERS) {
      const tile = h('button', 'opponent-tile');
      const text = h('div', 'opponent-text');
      text.append(h('div', 'opponent-name', c.nickname), h('div', 'opponent-full', c.name), h('div', 'opponent-tagline', c.tagline));
      tile.append(portraitBadge(c, 'portrait-face small'), text, h('div', 'seat-badge'));
      onTap(tile, () => {
        s.commentator = s.commentator === c.id ? null : c.id;
        refreshCompany();
      });
      tiles.set(c.id, tile);
      grid.append(tile);
    }
    onTap(random, () => {
      s.commentator = null;
      refreshCompany();
    });
    const refreshCompany = () => {
      random.classList.toggle('selected', s.commentator === null);
      for (const [id, tile] of tiles) {
        tile.classList.toggle('selected', id === s.commentator);
        tile.querySelector('.seat-badge')!.textContent = id === s.commentator ? 'Watching' : '';
      }
      hint.textContent = s.commentator === null ? 'Someone from the card room' : 'Ready!';
    };
    refreshCompany();
    row.append(head, grid);
    panel.append(row);
  } else {
    panel.append(h('div', 'setup-note', "You're playing alone. Turn on the Solitaire commentator in Settings for some company."));
  }

  const buttons = h('div', 'dialog-buttons');
  const back = h('button', 'big-button secondary', 'Back');
  const start = h('button', 'big-button', 'Deal!');
  onTap(back, actions.back);
  onTap(start, () => actions.start(s));
  buttons.append(back, rules, start);
  panel.append(buttons);

  function refresh(): void {
    gameNote.textContent = SOLITAIRE_GAME_TEXT[s.game][1];
    optionSlot.replaceChildren();
    if (s.game === 'klondike') {
      optionSlot.append(
        choiceRow<'1' | '3'>(
          'Draw',
          [
            ['1', '1 card'],
            ['3', '3 cards'],
          ],
          String(s.klondikeDraw) as '1' | '3',
          (v) => (s.klondikeDraw = v === '3' ? 3 : 1),
        ),
      );
    } else if (s.game === 'spider') {
      optionSlot.append(
        choiceRow<'1' | '2' | '4'>(
          'Suits',
          [
            ['1', '1 suit'],
            ['2', '2 suits'],
            ['4', '4 suits'],
          ],
          String(s.spiderSuits) as '1' | '2' | '4',
          (v) => (s.spiderSuits = v === '4' ? 4 : v === '2' ? 2 : 1),
        ),
      );
    }
    rules.replaceChildren(rulesButton(screen, s.game));
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}

// ------------------------------------------------------------------ solitaire (spec 20)

let guestSolitairePrefs: profile.SolitairePrefs = { ...profile.DEFAULT_SOLITAIRE_PREFS };

function solitairePrefs(): profile.SolitairePrefs {
  return activeProfile()?.prefs.solitaire ?? guestSolitairePrefs;
}

export function solitaireSetup(): void {
  showSolitaireSetup(stage, solitairePrefs(), activeSettings().solitaireCommentator === 'on', {
    back: menu,
    start: (s) => {
      const cur = activeProfile();
      if (cur) replaceProfile({ ...cur, prefs: { ...cur.prefs, solitaire: s } });
      else guestSolitairePrefs = s;
      playSolitaire(s);
    },
  });
}

/** Record a finished solitaire game: stats, KardCoins, and the regulars' background round (spec 15 §6.2). */
function recordSolitaire(g: SolitaireGameResult): SolitaireRecord | null {
  const p = activeProfile();
  if (!p) return null;
  const r = profile.recordSolitaireGame(p, g, new Date().toISOString());
  replaceProfile(r.profile);
  settleRegulars([]);
  const name = profile.SOLITAIRE_NAMES[g.variant];
  const detail = g.won ? `Win: ${name}` : `Good try: ${g.done} of ${g.total} cards cleared`;
  return { award: { total: r.payout.coins, detail, balance: activeProfile()!.coins }, newBestTime: r.newBestTime };
}

export function playSolitaire(prefs: profile.SolitairePrefs, demo: Demo = {}): void {
  clearTable();
  const seed = demo.seed ?? Date.now() >>> 0;
  const option = prefs.game === 'klondike' ? prefs.klondikeDraw : prefs.game === 'spider' ? prefs.spiderSuits : 1;
  const on = activeSettings().solitaireCommentator === 'on';
  const commentator = on
    ? ((prefs.commentator ? characterById(prefs.commentator) : undefined) ?? new Rng(seed ^ 0x501).pick(CHARACTERS))
    : null;
  const t = new SolitaireTable(stage, {
    variant: solitaire.variantOf(prefs.game, option),
    commentator,
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    onGameFinished: (g) => (demo.autoplay && !demo.record ? null : recordSolitaire(g)),
    highlightMatches: prefs.highlightMatches,
    onExit: (next) => (next === 'again' ? playSolitaire(prefs) : menu()),
  });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  if (hash.has('solitaire-setup')) {
    solitaireSetup();
    return true;
  }
  if (hash.has('solitaire')) {
    const game = hash.get('game') as solitaire.SolitaireGame | null;
    const option = Number(hash.get('option') ?? 1);
    const prefs: profile.SolitairePrefs = {
      ...solitairePrefs(),
      ...(game && solitaire.SOLITAIRE_GAMES.includes(game) ? { game } : {}),
      klondikeDraw: option === 3 ? 3 : 1,
      spiderSuits: option === 4 ? 4 : option === 2 ? 2 : 1,
      ...(hash.has('highlight') ? { highlightMatches: true } : {}),
    };
    playSolitaire(prefs, demoFrom(hash));
    return true;
  }
  return false;
}
