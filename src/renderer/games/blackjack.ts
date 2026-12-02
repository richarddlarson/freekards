/**
 * Blackjack (spec 23): setup screen, the KardCoins behind the table, and starting a session.
 */
import { blackjack, casino, profile, Rng, type Difficulty } from '../../logic/index.js';
import { CHARACTERS, characterById } from '../content.js';
import { choiceRow, h, onTap, type Stage } from '../stage.js';
import { coinBadge } from '../profile-screens.js';
import { activeProfile, activeSettings, REGULARS, replaceProfile } from '../profiles.js';
import { clearTable, demoFrom, guestProfile, menu, showTable, stage, type Demo } from '../app.js';
import { portraitBadge, rulesButton, STAKES_LABELS } from './common.js';
import { BlackjackTable, type BlackjackBank } from '../table/blackjack-table.js';

const BLACKJACK_SEAT_LABELS = ['Your right', 'Your left', 'Far right', 'Far left'];

/**
 * Blackjack setup (spec 23 §4.1): stakes, the table's rule options, difficulty, and 0 to 4 regulars
 * (chosen, or Random). Each regular's KardCoins are shown; one who can't afford the stakes can't be picked.
 */
export function showBlackjackSetup(
  stage: Stage,
  initial: profile.BlackjackPrefs,
  coins: { balance: number; regularCoins(id: string): number },
  actions: { start(s: profile.BlackjackPrefs): void; back(): void },
): void {
  stage.clear();
  const s: profile.BlackjackPrefs = { ...initial, opponents: initial.opponents ? [...initial.opponents] : null };
  const screen = h('div', 'screen setup-screen');
  const panel = h('div', 'setup-panel blackjack-setup');
  panel.append(h('h2', 'setup-title', 'Blackjack'));
  const stakesNote = h('div', 'setup-note');
  panel.append(
    choiceRow<blackjack.BlackjackStakesId>(
      'Stakes',
      blackjack.BLACKJACK_STAKES_IDS.map((id) => [id, STAKES_LABELS[id]] as [blackjack.BlackjackStakesId, string]),
      s.stakes,
      (v) => {
        s.stakes = v;
        refresh();
      },
    ),
    stakesNote,
    choiceRow<'1' | '2' | '6'>(
      'Decks',
      blackjack.DECK_CHOICES.map((d) => [String(d), String(d)] as ['1' | '2' | '6', string]),
      String(s.decks) as '1' | '2' | '6',
      (v) => (s.decks = Number(v) as 1 | 2 | 6),
    ),
    choiceRow<'stands' | 'hits'>(
      'Soft 17',
      [
        ['stands', 'Dealer stands'],
        ['hits', 'Dealer hits'],
      ],
      s.dealerHitsSoft17 ? 'hits' : 'stands',
      (v) => (s.dealerHitsSoft17 = v === 'hits'),
    ),
    choiceRow<'no' | 'yes'>(
      'Surrender',
      [
        ['no', 'Not allowed'],
        ['yes', 'Allowed'],
      ],
      s.surrender ? 'yes' : 'no',
      (v) => (s.surrender = v === 'yes'),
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
    choiceRow<'0' | '1' | '2' | '3' | '4'>(
      'Regulars',
      [
        ['0', 'Just me'],
        ['1', '1'],
        ['2', '2'],
        ['3', '3'],
        ['4', '4'],
      ],
      String(s.regulars) as '0',
      (v) => {
        s.regulars = Number(v) as 0 | 1 | 2 | 3 | 4;
        if (s.opponents && s.opponents.length > s.regulars) s.opponents = s.opponents.slice(0, s.regulars);
        if (s.opponents?.length === 0) s.opponents = null;
        refresh();
      },
    ),
  );

  const row = h('div', 'setup-row');
  const random = h('button', 'choice', 'Random');
  const hint = h('span', 'setup-hint', '');
  const head = h('div', 'opponents-head');
  head.append(h('div', 'setup-label', 'Who'), random, hint);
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
      else if (s.regulars === 1) s.opponents = [c.id];
      else if (chosen.length < s.regulars) s.opponents = [...chosen, c.id];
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
  buttons.append(back, rulesButton(screen, 'blackjack'), start);
  panel.append(buttons);

  function refresh(): void {
    const st = blackjack.BLACKJACK_STAKES[s.stakes];
    const can = (id: string) => coins.regularCoins(id) >= st.minBuyIn;
    if (s.opponents) {
      s.opponents = s.opponents.filter(can);
      if (s.opponents.length === 0) s.opponents = null;
    }
    const you = Math.min(coins.balance, st.buyIn);
    const short = coins.balance < st.minBuyIn;
    stakesNote.textContent = short
      ? `Bets ${st.minBet} to ${st.maxBet} · You need at least ${st.minBuyIn} KardCoins to sit down (you have ${coins.balance.toLocaleString('en-US')})`
      : `Bets ${st.minBet} to ${st.maxBet} · You sit down with ${you.toLocaleString('en-US')} of your ${coins.balance.toLocaleString('en-US')} KardCoins`;
    stakesNote.classList.toggle('warning', short);
    row.hidden = s.regulars === 0;
    random.classList.toggle('selected', s.opponents === null);
    const chosen = s.opponents ?? [];
    for (const [id, tile] of tiles) {
      const i = chosen.indexOf(id);
      tile.disabled = !can(id);
      tile.classList.toggle('selected', i >= 0);
      tile.querySelector('.seat-badge')!.textContent = i >= 0 ? BLACKJACK_SEAT_LABELS[i]! : tile.disabled ? 'Short on coins' : '';
    }
    const able = CHARACTERS.filter((c) => can(c.id)).length;
    const n = s.regulars;
    hint.textContent =
      s.opponents === null
        ? able < n
          ? `${able} random regular${able === 1 ? '' : 's'} (the others are short on coins)`
          : `${n} random regular${n === 1 ? '' : 's'}`
        : chosen.length === n
          ? 'Ready!'
          : `${chosen.length} chosen · pick ${n - chosen.length} more`;
    start.disabled = short || (s.opponents !== null && chosen.length !== n);
  }
  refresh();
  screen.append(panel);
  stage.el.append(screen);
}

// ------------------------------------------------------------------ blackjack (spec 23)

let guestBlackjackPrefs: profile.BlackjackPrefs = { ...profile.DEFAULT_BLACKJACK_PREFS };

function blackjackPrefs(): profile.BlackjackPrefs {
  return activeProfile()?.prefs.blackjack ?? guestBlackjackPrefs;
}

export function blackjackSetup(): void {
  const p = activeProfile() ?? guestProfile();
  showBlackjackSetup(
    stage,
    blackjackPrefs(),
    { balance: p.coins, regularCoins: (id) => casino.regularBalance(p, id) },
    {
      back: menu,
      start: (s) => {
        const cur = activeProfile();
        if (cur) replaceProfile({ ...cur, prefs: { ...cur.prefs, blackjack: s } });
        else guestBlackjackPrefs = s;
        playBlackjack(s);
      },
    },
  );
}

/** The KardCoins behind the blackjack table: the active profile, or a guest kept in memory (spec 15 §6.3). */
function blackjackBank(useProfile: boolean, stakes: blackjack.BlackjackStakes, start: profile.Profile): BlackjackBank {
  let guest = start;
  const get = () => (useProfile ? (activeProfile() ?? guest) : guest);
  const put = (p: profile.Profile): void => {
    if (useProfile && activeProfile()) replaceProfile(p);
    else guest = p;
  };
  const now = () => new Date().toISOString();
  return {
    balance: () => get().coins,
    rebuy: () => {
      const r = casino.blackjackRebuy(get(), now());
      if (!r) return null;
      put(r.profile);
      return r.chips;
    },
    regularRebuy: (id) => {
      const r = casino.blackjackSeatRegular(get(), id);
      if (!r) return null;
      put(r.profile);
      return r.chips;
    },
    regularLeaves: (id) => put(casino.blackjackRegularLeaves(get(), id)),
    seatRegular: (exclude) => {
      const p = get();
      const free = CHARACTERS.filter(
        (c) => !exclude.includes(c.id) && casino.blackjackBuyIn(casino.regularBalance(p, c.id), stakes) !== null,
      );
      if (free.length === 0) return null;
      const c = free[Math.floor(Math.random() * free.length)]!;
      const r = casino.blackjackSeatRegular(p, c.id);
      if (!r) return null;
      put(r.profile);
      return { character: c, chips: r.chips };
    },
    saveTable: (you, regulars) => put(casino.blackjackSaveTable(get(), you, regulars)),
    cashOut: (session) => {
      const r = casino.blackjackCashOut(get(), session, REGULARS, now());
      put(r.profile);
      return { net: r.net, cashed: r.cashed, balance: r.profile.coins };
    },
  };
}

export function playBlackjack(prefs: profile.BlackjackPrefs, demo: Demo = {}): void {
  clearTable();
  const seed = demo.seed ?? Date.now() >>> 0;
  const stakes = blackjack.BLACKJACK_STAKES[prefs.stakes];
  // A computer-played demo never touches the player's coins.
  const useProfile = !!activeProfile() && (!demo.autoplay || !!demo.record);
  const start = useProfile ? activeProfile()! : guestProfile();
  if (casino.blackjackBuyIn(start.coins, stakes) === null) return blackjackSetup();
  const affordable = (id: string) => casino.blackjackBuyIn(casino.regularBalance(start, id), stakes) !== null;
  const chosen = prefs.opponents?.filter(affordable) ?? [];
  const ids =
    chosen.length > 0 ? chosen : new Rng(seed ^ 0xb1a).shuffle(CHARACTERS.map((c) => c.id).filter(affordable)).slice(0, prefs.regulars);
  const seated = casino.blackjackSitDown(start, prefs.stakes, ids.slice(0, prefs.regulars), new Date().toISOString());
  const t0 = seated.casino.blackjackTable!;
  const opponents = ids.filter((id) => t0.regulars[id] !== undefined).map((id) => characterById(id)!);
  const bank = blackjackBank(useProfile, stakes, seated);
  if (useProfile) replaceProfile(seated);
  const t = new BlackjackTable(stage, {
    rules: { decks: prefs.decks, dealerHitsSoft17: prefs.dealerHitsSoft17, surrender: prefs.surrender },
    stakes,
    chips: [t0.you, ...opponents.map((c) => t0.regulars[c.id]!)],
    bank,
    difficulty: prefs.difficulty,
    opponents,
    seed,
    autoplay: demo.autoplay,
    speed: demo.speed,
    getSettings: activeSettings,
    onExit: (next) => (next === 'again' ? blackjackSetup() : menu()),
  });
  showTable(t);
}

export function route(hash: URLSearchParams): boolean {
  if (hash.has('blackjack-setup')) {
    blackjackSetup();
    return true;
  }
  if (hash.has('blackjack')) {
    const stakes = hash.get('stakes');
    const regulars = Number(hash.get('regulars') ?? 4);
    const decks = Number(hash.get('decks') ?? 6);
    playBlackjack(
      {
        ...blackjackPrefs(),
        stakes: stakes === 'medium' || stakes === 'high' ? stakes : 'low',
        regulars: regulars >= 0 && regulars <= 4 ? (regulars as 0 | 1 | 2 | 3 | 4) : 4,
        opponents: null,
        decks: decks === 1 || decks === 2 ? decks : 6,
        dealerHitsSoft17: hash.has('h17'),
        surrender: hash.has('surrender'),
      },
      demoFrom(hash),
    );
    return true;
  }
  return false;
}
