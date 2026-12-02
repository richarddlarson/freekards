/**
 * Poker (spec 19): setup screen, the KardCoins behind the table, and starting a session.
 */
import { casino, poker, profile, Rng, type Difficulty } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { coinBadge } from '../profile-screens.js';
import { activeProfile, activeSettings, REGULARS, replaceProfile } from '../profiles.js';
import { clearTable, demoFrom, guestProfile, menu, showTable, stage, type Demo } from '../app.js';
import { portraitBadge, rulesButton, STAKES_LABELS } from './common.js';
import { PokerTable, type PokerBank } from '../table/poker-table.js';

const POKER_SEAT_LABELS = ['West', 'North', 'East'];

/**
 * Poker setup (spec 19 §4.1): game, stakes, difficulty, and 1 to 3 opponents (or Random). Each
 * regular's KardCoins are shown; one who can't afford the stakes can't be picked.
 */
export function showPokerSetup(
  stage: Stage,
  initial: profile.PokerPrefs,
  coins: { balance: number; regularCoins(id: string): number },
  actions: { start(s: profile.PokerPrefs): void; back(): void },
): void {
  stage.clear();
  const s: profile.PokerPrefs = { ...initial, opponents: initial.opponents ? [...initial.opponents] : null };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel poker-setup');
  panel.append(h('h2', 'setup-title', 'Poker'));
  const game = choiceRow<'draw'>('Game', [['draw', 'Five-Card Draw']], 'draw', () => undefined);
  game.append(h('span', 'setup-hint', 'More poker games are coming'));
  const stakesNote = h('div', 'setup-note');
  panel.append(
    game,
    choiceRow<poker.StakesId>(
      'Stakes',
      poker.STAKES_IDS.map((id) => [id, STAKES_LABELS[id]] as [poker.StakesId, string]),
      s.stakes,
      (v) => {
        s.stakes = v;
        refresh();
      },
    ),
    stakesNote,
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

  const row = h('div', 'setup-row');
  const random = h('button', 'choice', 'Random');
  const hint = h('span', 'setup-hint', '');
  const head = h('div', 'opponents-head');
  head.append(h('div', 'setup-label', 'Opponents'), random, hint);
  const grid = h('div', 'opponent-grid');
  const tiles = new Map<string, HTMLButtonElement>();
  for (const c of CHARACTERS) {
    const tile = h('button', 'opponent-tile');
    const text = h('div', 'opponent-text');
    const money = h('div', 'opponent-coins');
    money.append(coinBadge(coins.regularCoins(c.id), false));
    text.append(h('div', 'opponent-name', c.nickname), h('div', 'opponent-full', c.name), money);
    tile.append(portraitBadge(c, 'portrait-face small'), text, h('div', 'seat-badge'));
    onTap(tile, () => {
      if (tile.disabled) return;
      const chosen = s.opponents ?? [];
      if (chosen.includes(c.id)) s.opponents = chosen.filter((x) => x !== c.id);
      else if (chosen.length < 3) s.opponents = [...chosen, c.id];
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
  const start = h('button', 'big-button', 'Sit down');
  onTap(back, actions.back);
  onTap(start, () => {
    if (!start.disabled) actions.start(s);
  });
  buttons.append(back, rulesButton(screen, 'five-card-draw'), start);
  panel.append(buttons);

  function refresh(): void {
    const st = poker.STAKES[s.stakes];
    const can = (id: string) => coins.regularCoins(id) >= st.minBuyIn;
    // Drop picks who can't afford the new stakes.
    if (s.opponents) {
      s.opponents = s.opponents.filter(can);
      if (s.opponents.length === 0) s.opponents = null;
    }
    const you = Math.min(coins.balance, st.buyIn);
    const short = coins.balance < st.minBuyIn;
    stakesNote.textContent = short
      ? `Ante ${st.ante} · Bets ${st.smallBet} and ${st.bigBet} · You need at least ${st.minBuyIn} KardCoins to sit down (you have ${coins.balance.toLocaleString('en-US')})`
      : `Ante ${st.ante} · Bets ${st.smallBet} and ${st.bigBet} · You sit down with ${you.toLocaleString('en-US')} of your ${coins.balance.toLocaleString('en-US')} KardCoins`;
    stakesNote.classList.toggle('warning', short);
    random.classList.toggle('selected', s.opponents === null);
    const chosen = s.opponents ?? [];
    for (const [id, tile] of tiles) {
      const i = chosen.indexOf(id);
      tile.disabled = !can(id);
      tile.classList.toggle('selected', i >= 0);
      tile.querySelector('.seat-badge')!.textContent = i >= 0 ? POKER_SEAT_LABELS[i]! : tile.disabled ? 'Short on coins' : '';
    }
    const able = CHARACTERS.filter((c) => can(c.id)).length;
    hint.textContent =
      able === 0
        ? 'Nobody can afford these stakes'
        : s.opponents === null
          ? `${Math.min(3, able)} random regulars`
          : chosen.length === 3
            ? 'Ready!'
            : `${chosen.length} chosen · pick up to ${3 - chosen.length} more`;
    start.disabled = short || able === 0;
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}

// ------------------------------------------------------------------ poker (spec 19)

let guestPokerPrefs: profile.PokerPrefs = { ...profile.DEFAULT_POKER_PREFS };
function pokerPrefs(): profile.PokerPrefs {
  return activeProfile()?.prefs.poker ?? guestPokerPrefs;
}

export function pokerSetup(): void {
  const p = activeProfile() ?? guestProfile();
  showPokerSetup(
    stage,
    pokerPrefs(),
    { balance: p.coins, regularCoins: (id) => casino.regularBalance(p, id) },
    {
      back: menu,
      start: (s) => {
        const cur = activeProfile();
        if (cur) replaceProfile({ ...cur, prefs: { ...cur.prefs, poker: s } });
        else guestPokerPrefs = s;
        playPoker(s);
      },
    },
  );
}

/** The KardCoins behind the table: the active profile, or a guest kept in memory (spec 15 §6.3). */
function pokerBank(useProfile: boolean, stakes: poker.Stakes, start: profile.Profile): { bank: PokerBank; get(): profile.Profile } {
  let guest = start;
  const get = () => (useProfile ? (activeProfile() ?? guest) : guest);
  const put = (p: profile.Profile): void => {
    if (useProfile && activeProfile()) replaceProfile(p);
    else guest = p;
  };
  const now = () => new Date().toISOString();
  const bank: PokerBank = {
    balance: () => get().coins,
    rebuy: () => {
      const r = casino.rebuy(get(), now());
      if (!r) return null;
      put(r.profile);
      return r.chips;
    },
    regularRebuy: (id) => {
      const r = casino.seatRegular(get(), id);
      if (!r) return null;
      put(r.profile);
      return r.chips;
    },
    regularLeaves: (id) => put(casino.regularLeaves(get(), id)),
    seatRegular: (exclude) => {
      const p = get();
      const free = CHARACTERS.filter((c) => !exclude.includes(c.id) && casino.buyInAmount(casino.regularBalance(p, c.id), stakes) !== null);
      if (free.length === 0) return null;
      const c = free[Math.floor(Math.random() * free.length)]!;
      const r = casino.seatRegular(p, c.id);
      if (!r) return null;
      put(r.profile);
      return { character: c, chips: r.chips };
    },
    saveTable: (you, regulars) => put(casino.saveTable(get(), you, regulars)),
    cashOut: (session) => {
      const r = casino.cashOut(get(), session, REGULARS, now());
      put(r.profile);
      return { net: r.net, cashed: r.cashed, balance: r.profile.coins };
    },
  };
  return { bank, get };
}

export function playPoker(prefs: profile.PokerPrefs, demo: Demo = {}): void {
  clearTable();
  const seed = demo.seed ?? Date.now() >>> 0;
  const stakes = poker.STAKES[prefs.stakes];
  // A computer-played demo never touches the player's coins.
  const useProfile = !!activeProfile() && (!demo.autoplay || !!demo.record);
  const start = useProfile ? activeProfile()! : guestProfile();
  if (casino.buyInAmount(start.coins, stakes) === null) return pokerSetup();
  const affordable = (id: string) => casino.buyInAmount(casino.regularBalance(start, id), stakes) !== null;
  const chosen = prefs.opponents?.filter(affordable) ?? [];
  const ids = chosen.length > 0 ? chosen : new Rng(seed ^ 0x9e1).shuffle(CHARACTERS.map((c) => c.id).filter(affordable)).slice(0, 3);
  const seated = casino.sitDown(start, prefs.stakes, ids, new Date().toISOString());
  const t0 = seated.casino.pokerTable!;
  const opponents = ids.filter((id) => t0.regulars[id] !== undefined).map((id) => characterById(id)!);
  const { bank } = pokerBank(useProfile, stakes, seated);
  if (useProfile) replaceProfile(seated);
  const t = new PokerTable(stage, {
    stakes,
    chips: [t0.you, ...opponents.map((c) => t0.regulars[c.id]!)],
    bank,
    difficulty: prefs.difficulty,
    opponents,
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    onExit: (next) => (next === 'again' ? pokerSetup() : menu()),
  });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  if (hash.has('poker-setup')) {
    pokerSetup();
    return true;
  }
  if (!hash.has('poker')) return false;
  const stakes = hash.get('stakes');
  playPoker({ ...pokerPrefs(), stakes: stakes === 'medium' || stakes === 'high' ? stakes : 'low' }, demoFrom(hash));
  return true;
}
