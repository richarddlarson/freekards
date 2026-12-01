/**
 * The blackjack table (spec 23 §4): the player and up to four regulars against the house dealer.
 * Bets are made by tapping chips, which fly from the player's stack to her spot; moves are buttons
 * above the chips, with a Hint that names the basic-strategy move. Regulars who run out of chips buy
 * more or leave, and another regular may take the seat. Leaving cashes everyone out through the bank
 * (spec 15 §6.3). Game state is only changed through engine actions.
 */
import { blackjack, blackjackLayout as BL, dialogue, layout, type Card, type casino } from '../../logic/index.js';
import { cardBackUrl, chipUrl, preloadChipImages } from '../content.js';
import { h, onTap } from '../stage.js';
import { audio } from '../audio.js';
import { CardSprite, transformFor } from './card-sprite.js';
import { ChipPile, flyChips } from './chips.js';
import { Cancelled, TableBase, type TableOptions } from './table-base.js';

type CharacterDef = dialogue.CharacterDef;
type BjState = blackjack.BjState;
type BjEvent = blackjack.BjEvent;
type BjMove = blackjack.BjMove;

/** Seats 0–4; a seat sits at the layout position with the same number (spec 23 §4.2). */
const SEATS = [0, 1, 2, 3, 4] as const;
/** Play order: the dealer's left (the far right as the player sees it) first. */
export const PLAY_ORDER = [3, 1, 0, 2, 4];
const B = BL.BLACKJACK_LAYOUT;
const CHIP = B.chipScale;

/** Presentation timing (spec 23 §4.4), milliseconds. */
export const BLACKJACK_TIMING = {
  dealStagger: 160,
  dealFlight: 300,
  hitFlight: 320,
  chipFlight: 420,
  flipHalf: 130,
  /** Pause after the dealer turns the hole card, and between the dealer's cards (× Game speed). */
  dealerPause: 650,
  /** Pause after the round is paid, before the cards are cleared (× Game speed). */
  afterRound: 1400,
  sweepFlight: 380,
  /** Demo mode: wait before the next round. */
  demoNextRound: 900,
};
const BT = BLACKJACK_TIMING;

/** What the table asks of the player's KardCoins and the regulars' (implemented with the profile). */
export interface BlackjackBank {
  balance(): number;
  rebuy(): number | null;
  regularRebuy(id: string): number | null;
  regularLeaves(id: string): void;
  seatRegular(exclude: readonly string[]): { character: CharacterDef; chips: number } | null;
  saveTable(you: number, regulars: Record<string, number>): void;
  cashOut(session: casino.BlackjackSession): { net: number; cashed: number; balance: number };
}

export interface BlackjackTableOptions extends TableOptions {
  rules: blackjack.BlackjackRules;
  stakes: blackjack.BlackjackStakes;
  /** Chips for the player, then each regular (seats 1–4, matching `opponents`). */
  chips: number[];
  bank: BlackjackBank;
}

const OUTCOME_TEXT: Record<blackjack.BjOutcome, string> = {
  blackjack: 'Blackjack!',
  win: 'Win',
  push: 'Push',
  lose: 'Lose',
  bust: 'Bust',
  surrender: 'Surrender',
};

export class BlackjackTable extends TableBase {
  protected readonly rulesGame = 'blackjack' as const;
  private state: BjState;
  private readonly ais: (blackjack.BlackjackAiPlayer | null)[] = [];
  private bl: BL.BlackjackLayout;
  /** Sprites for each seat's hands, in the same order as the engine's cards. */
  private sprites: CardSprite[][][] = SEATS.map(() => []);
  private dealerSprites: CardSprite[] = [];
  private readonly stacks: ChipPile[] = [];
  /** Each hand's bet, by seat and hand. */
  private bets: ChipPile[][] = SEATS.map(() => []);
  private readonly insurancePiles: ChipPile[] = [];
  private badges: HTMLElement[][] = SEATS.map(() => []);
  private readonly spotEls: HTMLElement[] = [];
  private readonly chipLayer = h('div', 'chip-layer');
  private readonly felt = h('div', 'bj-felt');
  private readonly shoe = h('div', 'bj-shoe');
  private readonly discard = h('div', 'bj-discard');
  private readonly dealerPlate = h('div', 'nameplate bj-dealer-plate', 'Dealer');
  private readonly dealerBadge = h('div', 'bj-badge dealer');
  private readonly prompt = h('div', 'rummy-prompt bj-prompt');
  private readonly buttonRow = h('div', 'rummy-actions bj-buttons');
  private readonly meter = h('div', 'chip-meter');
  private readonly meterLabel = h('div', 'meter-label', 'Your chips');
  private readonly meterAmount = h('span', 'meter-amount', '0');
  private readonly meterBank = h('div', 'meter-bank');
  private meterShown: number | null = null;
  private stacksBuilt = false;
  /** The dealer's hole card has been turned over this round. */
  private holeFlipped = false;
  private leaving = false;
  /** Resolves the player's current choice (a bet, a move, insurance), or null. */
  private choose: ((c: string) => void) | null = null;
  private betting = false;
  /** The player's bet being built from chips before Deal, and her last bet (for Rebet). */
  private pending = 0;
  private lastBet = 0;
  private readonly rows: { name: HTMLElement; chips: HTMLElement }[] = [];
  private readonly scoreInfo = h('div', 'score-info');
  private readonly session: { -readonly [K in keyof casino.BlackjackSession]: casino.BlackjackSession[K] };
  private readonly bank: BlackjackBank;
  private readonly seatRng: () => number;

  constructor(stage: ConstructorParameters<typeof TableBase>[0], private readonly opts: BlackjackTableOptions) {
    super(stage, opts);
    this.bank = opts.bank;
    this.bl = BL.blackjackLayout(stage.vp);
    this.state = blackjack.createBlackjackGame({
      seed: opts.seed,
      rules: opts.rules,
      stakes: opts.stakes,
      chips: SEATS.map((s) => (s === 0 || opts.opponents[s - 1] ? (opts.chips[s] ?? 0) : null)),
      order: PLAY_ORDER,
    });
    for (const s of SEATS) this.ais[s] = this.seatAi(s);
    this.session = { broughtIn: opts.chips[0]!, roundsPlayed: 0, roundsWon: 0, blackjacks: 0, biggestWin: null, regularIds: opts.opponents.map((c) => c.id) };
    let r = (opts.seed ^ 0xb1ac) >>> 0;
    this.seatRng = () => ((r = (Math.imul(r ^ (r >>> 15), 2246822519) + 1) >>> 0) / 4294967296);
    this.init();
  }

  private seatAi(seat: number): blackjack.BlackjackAiPlayer | null {
    if (seat === 0 ? !this.opts.autoplay : !this.seatsDef[seat]) return null;
    return blackjack.createBlackjackAi(this.aiProfile(seat), this.aiSeed(seat) + this.state.round * 101);
  }

  private here(seat: number): boolean {
    return this.state.present[seat]! && (seat === 0 || !!this.seatsDef[seat]);
  }

  // ------------------------------------------------------------------ TableBase hooks

  protected portraitSpot(seat: number): { point: layout.Point; bubbleSide: 'left' | 'right' } {
    const p = this.bl.portraits[seat]!;
    // Near seats open their bubbles outward, far seats inward (there's no room outside).
    const right = p.x > this.bl.center.x;
    return { point: p, bubbleSide: seat <= 2 ? (right ? 'right' : 'left') : right ? 'left' : 'right' };
  }

  protected override buildTable(): void {
    this.root.classList.add('blackjack-table');
    this.root.insertBefore(this.felt, this.cardLayer);
    this.root.insertBefore(this.chipLayer, this.cardLayer);
    this.felt.append(this.feltPrinting());
    for (const s of SEATS) {
      const spot = h('div', 'bj-spot');
      this.spotEls[s] = spot;
      this.felt.append(spot);
      this.stacks[s] = new ChipPile(this.chipLayer, s !== 0, 'seat-stack', 'stack', CHIP);
      this.insurancePiles[s] = new ChipPile(this.chipLayer, true, 'bet-pile', 'fewest', CHIP);
    }
    const back = h('img', 'bj-shoe-card');
    back.src = cardBackUrl(this.prefs().cardDeck);
    back.alt = '';
    this.shoe.append(back);
    const dback = h('img', 'bj-discard-card');
    dback.src = back.src;
    dback.alt = '';
    this.discard.append(dback);
    this.discard.hidden = false;
    this.felt.append(this.shoe, this.discard);
    this.dealerBadge.hidden = true;
    this.root.append(this.dealerPlate, this.dealerBadge);
    this.stacks[0]!.onChange = (n) => this.updateMeter(n);
    const amountRow = h('div', 'meter-row');
    amountRow.append(h('span', 'coin-icon large', 'K'), this.meterAmount);
    this.meter.append(this.meterLabel, amountRow, this.meterBank);
    this.meter.hidden = true;
    this.prompt.hidden = true;
    this.buttonRow.hidden = true;
    this.root.append(this.meter, this.prompt, this.buttonRow);
    this.syncChips();
  }

  /** "BLACKJACK PAYS 3 TO 2" and the house rules, printed along the curve of the felt. */
  private feltPrinting(): SVGSVGElement {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'bj-printing');
    svg.setAttribute('viewBox', '-700 -140 1400 280');
    const r = this.opts.rules;
    const lines: [string, string, number][] = [
      ['M -600 -90 Q 0 70 600 -90', 'BLACKJACK PAYS 3 TO 2', 52],
      ['M -560 -30 Q 0 120 560 -30', `${r.dealerHitsSoft17 ? 'DEALER HITS SOFT 17' : 'DEALER STANDS ON ALL 17s'}  ·  INSURANCE PAYS 2 TO 1`, 26],
    ];
    const defs = document.createElementNS(NS, 'defs');
    svg.append(defs);
    lines.forEach(([d, text, size], i) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('id', `bj-arc-${i}`);
      path.setAttribute('d', d);
      defs.append(path);
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('font-size', String(size));
      t.setAttribute('class', i === 0 ? 'bj-print-main' : 'bj-print-sub');
      const tp = document.createElementNS(NS, 'textPath');
      tp.setAttribute('href', `#bj-arc-${i}`);
      tp.setAttribute('startOffset', '50%');
      tp.setAttribute('text-anchor', 'middle');
      tp.textContent = text;
      t.append(tp);
      svg.append(t);
    });
    return svg;
  }

  protected relayoutTable(): void {
    this.bl = BL.blackjackLayout(this.stage.vp);
    const L = this.bl;
    this.place(this.youPlate, L.you);
    this.place(this.meter, L.meter);
    this.place(this.prompt, L.prompt);
    this.place(this.buttonRow, L.buttons);
    this.place(this.dealerPlate, L.dealerPlate);
    this.place(this.dealerBadge, L.dealerBadge);
    this.place(this.shoe, L.shoe);
    this.place(this.discard, L.discard);
    const print = this.felt.querySelector<SVGSVGElement>('.bj-printing')!;
    print.style.left = `${L.felt.x}px`;
    print.style.top = `${L.felt.y}px`;
    for (const s of SEATS) {
      this.place(this.spotEls[s]!, L.spots[s]!);
      this.stacks[s]!.placeAt(L.stacks[s]!);
      this.insurancePiles[s]!.placeAt(this.insuranceSpot(s));
      this.placeSeat(s, 0);
    }
    this.place(this.toast, { x: L.center.x, y: L.felt.y + 120 });
    this.place(this.message, { x: L.center.x, y: L.felt.y + 120 });
    void this.syncDealer(0);
  }

  private insuranceSpot(seat: number): layout.Point {
    const p = this.bl.spots[seat]!;
    return { x: p.x + (seat === 0 ? 120 : 95) * Math.sign(this.bl.center.x - p.x || -1), y: p.y + 30 };
  }

  protected override settingsChanged(): void {
    const deck = this.prefs().cardDeck;
    for (const sp of this.allSprites()) sp.setDeck(deck);
    for (const img of this.felt.querySelectorAll<HTMLImageElement>('.bj-shoe-card, .bj-discard-card')) img.src = cardBackUrl(deck);
  }

  protected override menuExits(): { label: string; onTap(): void }[] {
    return [{ label: 'Leave table', onTap: () => this.askToLeave() }];
  }

  protected buildScorePanel(): void {
    const st = this.opts.stakes;
    const decks = this.opts.rules.decks;
    this.scorePanel.append(h('div', 'score-title', 'Blackjack'), h('div', 'score-sub', `Bets ${st.minBet} to ${st.maxBet} · ${decks} deck${decks > 1 ? 's' : ''}`));
    const grid = h('div', 'score-grid poker-grid');
    grid.append(h('span', 'score-head', ''), h('span', 'score-head', 'Chips'));
    for (const s of SEATS) {
      const name = h('span', 'score-name', '');
      const chips = h('span', 'score-num total', '');
      grid.append(name, chips);
      this.rows[s] = { name, chips };
    }
    this.scorePanel.append(grid, this.scoreInfo);
  }

  protected updateScores(): void {
    const s = this.state;
    for (const seat of SEATS) {
      const here = this.here(seat);
      const row = this.rows[seat]!;
      row.name.hidden = !here;
      row.chips.hidden = !here;
      if (!here) continue;
      row.name.textContent = this.nameOf(seat);
      row.chips.textContent = (s.chips[seat]! + (seat === 0 ? -this.pending : 0)).toLocaleString('en-US');
    }
    this.scoreInfo.textContent = s.round === 0 ? '' : `Round ${s.round}`;
  }

  protected override turnChanged(seat: number | null): void {
    for (const s of SEATS) this.rows[s]!.name.classList.toggle('turn', s === seat);
  }

  // ------------------------------------------------------------------ the game loop

  async run(): Promise<void> {
    try {
      await Promise.all([this.start(), preloadChipImages()]);
      await this.buildStacks([...SEATS]);
      for (;;) {
        if (!(await this.placeBets())) break;
        await this.playRound();
        if (!(await this.afterRound())) break;
      }
      this.leaveTable();
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }

  private apply(action: blackjack.BjAction): BjEvent[] {
    const step = blackjack.applyBlackjackAction(this.state, action);
    this.state = step.state;
    return step.events;
  }

  private talk(events: readonly BjEvent[]): void {
    const computerSeats = SEATS.filter((s) => s !== 0 && this.here(s));
    this.say(dialogue.blackjackCandidates(events, { computerSeats }));
  }

  /** Regulars bet, then the player. Returns false if the player leaves instead. */
  private async placeBets(): Promise<boolean> {
    for (const s of SEATS) if (s !== 0 || this.opts.autoplay) this.ais[s] = this.seatAi(s);
    for (const seat of PLAY_ORDER) {
      if (seat === 0 || !this.here(seat) || !blackjack.canBet(this.state, seat)) continue;
      const amount = this.ais[seat]!.chooseBet(this.state, seat);
      this.apply({ type: 'bet', seat, amount });
      void this.betFlight(seat, amount);
      await this.sleep(this.paced(260));
    }
    if (this.leaving) return false;
    const amount = this.opts.autoplay ? this.ais[0]!.chooseBet(this.state, 0) : await this.humanBet();
    if (amount === 0) return false;
    if (this.opts.autoplay) await this.betFlight(0, amount);
    this.apply({ type: 'bet', seat: 0, amount });
    this.pending = 0;
    this.lastBet = amount;
    this.syncChips();
    return true;
  }

  /** A bet's chips fly from the seat's stack to its spot. */
  private async betFlight(seat: number, amount: number): Promise<void> {
    const L = this.bl;
    const pile = this.betPile(seat, 0);
    this.stacks[seat]!.set(this.stacks[seat]!.value - amount);
    audio.play('chips.bet');
    await flyChips(this.chipLayer, amount, L.stacks[seat]!, L.spots[seat]!, this.ms(BT.chipFlight), CHIP);
    pile.set(pile.value + amount);
  }

  private betPile(seat: number, hand: number): ChipPile {
    let p = this.bets[seat]![hand];
    if (!p) {
      p = new ChipPile(this.chipLayer, true, 'bet-pile', 'fewest', CHIP);
      this.bets[seat]![hand] = p;
      const n = Math.max(1, this.state.hands[seat]!.length);
      p.placeAt(n > 1 ? BL.handBetSpot(this.bl, seat, hand, n) : this.bl.spots[seat]!);
    }
    return p;
  }

  // ------------------------------------------------------------------ the player's bet

  /** The chips the player may tap now: values up to the table maximum that still fit. */
  private chipFits(value: number): boolean {
    const st = this.state.stakes;
    return this.pending + value <= Math.min(st.maxBet, this.state.chips[0]!);
  }

  private humanBet(): Promise<number> {
    this.pending = 0;
    this.betting = true;
    this.spotEls[0]!.classList.add('open');
    return this.waitForPlayer<string>((resolve) => {
      this.choose = resolve;
      this.betButtons();
    })
      .then((c) => (c === 'leave' ? 0 : this.pending))
      .finally(() => {
        this.betting = false;
        this.spotEls[0]!.classList.remove('open');
        this.setActions(null);
      });
  }

  private betButtons(): void {
    const st = this.state.stakes;
    const chips = this.state.chips[0]!;
    const p = this.pending;
    const prompt =
      p === 0
        ? `Place your bet · ${st.minBet} to ${Math.min(st.maxBet, chips)}`
        : p < st.minBet
          ? `Bet ${p} · the minimum is ${st.minBet}`
          : `Bet ${p.toLocaleString('en-US')}`;
    const items: (HTMLElement | ActionButton)[] = [];
    const tray = h('div', 'bj-tray');
    for (const v of blackjack.BET_CHIPS.filter((x) => x <= st.maxBet)) {
      const b = h('button', 'bj-chip');
      const img = h('img', '');
      img.src = chipUrl(v);
      img.alt = String(v);
      img.draggable = false;
      b.append(img);
      b.title = `Add ${v}`;
      b.disabled = !this.chipFits(v);
      onTap(b, () => {
        if (!b.disabled) this.addChip(v);
      });
      tray.append(b);
    }
    items.push(tray);
    if (p > 0) items.push({ label: 'Clear', enabled: true, primary: false, onTap: () => this.clearBet() });
    else {
      const re = Math.min(this.lastBet, st.maxBet, chips);
      items.push({ label: re >= st.minBet ? `Rebet ${re}` : 'Rebet', enabled: re >= st.minBet, primary: false, onTap: () => this.rebet(re) });
    }
    items.push({ label: 'Deal', enabled: p >= st.minBet, onTap: () => this.pick('deal') });
    items.push({ label: 'Leave table', enabled: true, primary: false, onTap: () => this.pick('leave') });
    this.setActions(prompt, items);
  }

  private addChip(v: number): void {
    if (!this.betting || !this.chipFits(v)) return;
    this.pending += v;
    this.stacks[0]!.set(this.state.chips[0]! - this.pending);
    audio.play('chips.bet');
    const pile = this.betPile(0, 0);
    const to = this.pending;
    void flyChips(this.chipLayer, v, this.bl.stacks[0]!, this.bl.spots[0]!, this.ms(BT.chipFlight * 0.7), CHIP).then(() => {
      if (this.betting && this.pending >= to) pile.set(Math.max(pile.value, to));
    });
    this.updateScores();
    this.betButtons();
  }

  private clearBet(): void {
    const amt = this.pending;
    this.pending = 0;
    const pile = this.betPile(0, 0);
    pile.set(0);
    void flyChips(this.chipLayer, amt, this.bl.spots[0]!, this.bl.stacks[0]!, this.ms(BT.chipFlight * 0.7), CHIP).then(() => {
      this.stacks[0]!.set(this.state.chips[0]! - this.pending);
    });
    this.updateScores();
    this.betButtons();
  }

  private rebet(amount: number): void {
    if (amount < this.state.stakes.minBet) return;
    this.pending = 0;
    // One flight of the whole bet.
    this.pending = amount;
    this.stacks[0]!.set(this.state.chips[0]! - amount);
    audio.play('chips.bet');
    const pile = this.betPile(0, 0);
    void flyChips(this.chipLayer, amount, this.bl.stacks[0]!, this.bl.spots[0]!, this.ms(BT.chipFlight), CHIP).then(() => {
      if (this.betting && this.pending === amount) pile.set(amount);
    });
    this.updateScores();
    this.betButtons();
  }

  // ------------------------------------------------------------------ a round

  private async playRound(): Promise<void> {
    const events = this.apply({ type: 'deal' });
    if (this.state.hands[0]!.length > 0) this.session.roundsPlayed++;
    await this.animate(events);
    while (this.state.phase !== 'betting') {
      const seat = blackjack.actingSeat(this.state);
      if (seat === null) throw new Error('nobody to act');
      this.setTurn(seat);
      const human = seat === 0 && !this.opts.autoplay;
      let action: blackjack.BjAction;
      if (this.state.phase === 'insurance') {
        const take = human ? await this.humanInsurance() : (await this.think(), this.ais[seat]!.wantsInsurance(this.state, seat));
        action = { type: 'insurance', seat, take };
      } else {
        this.markActive();
        const move = human ? await this.humanMove() : (await this.think(), this.ais[seat]!.chooseMove(this.state, seat));
        action = { type: move, seat };
      }
      this.setTurn(null);
      this.setActions(null);
      await this.animate(this.apply(action));
    }
    this.markActive();
  }

  private humanInsurance(): Promise<boolean> {
    if (this.leaving) return Promise.resolve(false);
    const cost = blackjack.insuranceOffer(this.state, 0);
    const natural = blackjack.handIsBlackjack(this.state.hands[0]![0]!);
    return this.waitForPlayer<string>((resolve) => {
      this.choose = resolve;
      this.setActions(natural ? 'You have Blackjack · Take even money?' : `The dealer shows an Ace · Insurance costs ${cost} and pays 2 to 1`, [
        { label: natural ? 'Even money' : `Insurance ${cost}`, enabled: true, onTap: () => this.pick('yes') },
        { label: natural ? 'No thanks' : 'No insurance', enabled: true, primary: false, onTap: () => this.pick('no') },
      ]);
    }).then((c) => c === 'yes');
  }

  private humanMove(): Promise<BjMove> {
    const legal = blackjack.legalMoves(this.state, 0);
    if (this.leaving) return Promise.resolve('stand');
    let hinted: BjMove | null = null;
    const show = () => {
      const hand = blackjack.activeHand(this.state)!;
      const label = blackjack.handLabel(hand.cards, false);
      const up = blackjack.dealerUpCard(this.state)!;
      const which = this.state.hands[0]!.length > 1 ? `Hand ${this.state.turn!.hand + 1}: ` : '';
      const prompt = hinted ? `${which}${label} · Basic strategy says: ${blackjack.MOVE_NAMES[hinted]}` : `${which}${label} · The dealer shows ${upName(up)}`;
      const buttons: ActionButton[] = legal.map((m) => ({
        label: m === 'double' || m === 'split' ? `${blackjack.MOVE_NAMES[m]} (${hand.bet})` : blackjack.MOVE_NAMES[m],
        enabled: true,
        primary: m === 'surrender' ? false : undefined,
        hinted: m === hinted,
        onTap: () => this.pick(m),
      }));
      buttons.push({
        label: 'Hint',
        enabled: hinted === null,
        primary: false,
        onTap: () => {
          hinted = blackjack.basicStrategy(hand.cards, up, this.state.rules, legal);
          show();
        },
      });
      this.setActions(prompt, buttons);
    };
    return this.waitForPlayer<string>((resolve) => {
      this.choose = resolve;
      show();
    }).then((c) => c as BjMove);
  }

  private pick(c: string): void {
    const f = this.choose;
    this.choose = null;
    f?.(c);
  }

  private setActions(prompt: string | null, items: readonly (HTMLElement | ActionButton)[] = []): void {
    this.buttonRow.replaceChildren();
    this.prompt.hidden = prompt === null;
    if (prompt !== null) this.prompt.textContent = prompt;
    this.buttonRow.hidden = items.length === 0;
    for (const b of items) {
      if (b instanceof HTMLElement) {
        this.buttonRow.append(b);
        continue;
      }
      const el = h('button', `action-button inline${b.primary === false ? ' secondary' : ''}${b.hinted ? ' hinted' : ''}`, b.label);
      el.disabled = !b.enabled;
      onTap(el, () => {
        if (!el.disabled) b.onTap();
      });
      this.buttonRow.append(el);
    }
  }

  // ------------------------------------------------------------------ cards

  private allSprites(): CardSprite[] {
    return [...this.sprites.flat(2), ...this.dealerSprites];
  }

  /** Move a seat's cards, bets, and badges to where they belong now (after a split, a resize). */
  private placeSeat(seat: number, duration: number): Promise<unknown> {
    const hands = this.state.hands[seat]!;
    const n = Math.max(1, hands.length);
    const moves: Promise<void>[] = [];
    this.sprites[seat]!.forEach((hs, hand) =>
      hs.forEach((sp, i) => {
        sp.setZ(20 + seat * 40 + hand * 8 + i);
        moves.push(sp.moveTo(BL.handCardPlacement(this.bl, seat, hand, n, i), { duration: this.ms(duration) }));
      }),
    );
    this.bets[seat]!.forEach((p, hand) => p?.placeAt(n > 1 ? BL.handBetSpot(this.bl, seat, hand, n) : this.bl.spots[seat]!));
    this.badges[seat]!.forEach((b, hand) => b && this.place(b, BL.handBadgeSpot(this.bl, seat, hand, n)));
    return Promise.all(moves);
  }

  private syncDealer(duration: number): Promise<unknown> {
    const n = this.dealerSprites.length;
    return Promise.all(
      this.dealerSprites.map((sp, i) => {
        sp.setZ(10 + i);
        return sp.moveTo(BL.dealerCardPlacement(this.bl, i, n), { duration: this.ms(duration) });
      }),
    );
  }

  /** A card leaves the shoe for a seat's hand or the dealer. */
  private dealCard(e: Extract<BjEvent, { type: 'card_dealt' }>, delay: number, flight: number): Promise<unknown> {
    const sp = new CardSprite(e.card, this.cardLayer, { ...this.bl.shoe, rot: -8, scale: 0.55 }, this.prefs().cardDeck);
    this.later(delay, () => audio.play('card.deal'));
    if (e.seat === blackjack.DEALER) {
      this.dealerSprites.push(sp);
      if (e.faceUp) this.later(delay + flight * 0.4, () => sp.setFaceUp(true));
      // The other dealer cards slide over to make room.
      const n = this.dealerSprites.length;
      const others = this.dealerSprites.slice(0, -1).map((o, i) => o.moveTo(BL.dealerCardPlacement(this.bl, i, n), { duration: this.ms(flight), delay: this.ms(delay) }));
      sp.setZ(10 + n);
      return Promise.all([...others, sp.moveTo(BL.dealerCardPlacement(this.bl, n - 1, n), { duration: this.ms(flight), delay: this.ms(delay) })]);
    }
    const hs = (this.sprites[e.seat]![e.hand] ??= []);
    hs.push(sp);
    this.later(delay + flight * 0.4, () => sp.setFaceUp(true));
    const n = Math.max(1, this.state.hands[e.seat]!.length);
    sp.setZ(20 + e.seat * 40 + e.hand * 8 + hs.length);
    return sp.moveTo(BL.handCardPlacement(this.bl, e.seat, e.hand, n, hs.length - 1), { duration: this.ms(flight), delay: this.ms(delay) });
  }

  /** Turn the dealer's hole card over. */
  private async flipHole(): Promise<void> {
    const sp = this.dealerSprites[1];
    if (!sp) return;
    audio.play('card.place');
    const base = transformFor(sp.place);
    const a = sp.el.animate([{ transform: base }, { transform: `${base} scaleX(0.04)` }], { duration: this.ms(BT.flipHalf), easing: 'ease-in', fill: 'forwards' });
    await a.finished.catch(() => undefined);
    sp.setFaceUp(true);
    this.holeFlipped = true;
    const b = sp.el.animate([{ transform: `${base} scaleX(0.04)` }, { transform: base }], { duration: this.ms(BT.flipHalf), easing: 'ease-out' });
    a.cancel();
    await b.finished.catch(() => undefined);
  }

  // ------------------------------------------------------------------ badges

  private badge(seat: number, hand: number): HTMLElement {
    let b = this.badges[seat]![hand];
    if (!b) {
      b = h('div', 'bj-badge');
      b.dataset['side'] = BL.badgeSide(this.bl, seat);
      this.badges[seat]![hand] = b;
      this.root.append(b);
      const n = Math.max(1, this.state.hands[seat]!.length);
      this.place(b, BL.handBadgeSpot(this.bl, seat, hand, n));
    }
    return b;
  }

  /** Show every hand's total for the cards that have landed (until its result is shown). */
  private updateBadges(): void {
    const s = this.state;
    for (const seat of SEATS) {
      s.hands[seat]!.forEach((hd, i) => {
        const cards = hd.cards.slice(0, this.sprites[seat]![i]?.length ?? 0);
        if (cards.length < 2 || this.badges[seat]![i]?.classList.contains('result')) return;
        const b = this.badge(seat, i);
        const natural = cards.length === 2 && blackjack.handIsBlackjack(hd);
        b.textContent = blackjack.handLabel(cards, natural);
        b.className = `bj-badge${natural ? ' natural' : ''}`;
      });
    }
    const shown = s.dealer.slice(0, this.holeFlipped ? this.dealerSprites.length : Math.min(1, this.dealerSprites.length));
    this.dealerBadge.hidden = shown.length === 0;
    if (shown.length) {
      const natural = this.holeFlipped && shown.length === 2 && blackjack.handValue(shown).total === 21;
      this.dealerBadge.textContent = blackjack.handLabel(shown, natural);
      this.dealerBadge.className = `bj-badge dealer${natural ? ' natural' : ''}${blackjack.handValue(shown).total > 21 ? ' bust' : ''}`;
    }
  }

  /** Highlight the hand being played. */
  private markActive(): void {
    const t = this.state.phase === 'playing' ? this.state.turn : null;
    for (const seat of SEATS) this.badges[seat]!.forEach((b, i) => b?.classList.toggle('active', !!t && t.seat === seat && t.hand === i));
  }

  private showResult(seat: number, hand: number, outcome: blackjack.BjOutcome, net: number): void {
    const b = this.badge(seat, hand);
    const amount = net > 0 ? ` +${net}` : '';
    b.textContent = `${OUTCOME_TEXT[outcome]}${amount}`;
    const kind = outcome === 'blackjack' || outcome === 'win' ? 'won' : outcome === 'push' ? 'push' : 'lost';
    b.className = `bj-badge result ${kind}`;
  }

  // ------------------------------------------------------------------ chips

  /** Build seats' stacks chip by chip, one seat after another (D-095). */
  private async buildStacks(seats: readonly number[]): Promise<void> {
    const s = this.state;
    const stagger = this.ms(this.paced(40));
    const drop = this.ms(this.paced(220));
    const builds = seats
      .filter((seat) => this.here(seat) && s.chips[seat]! > 0)
      .map((seat, i) => {
        const pile = this.stacks[seat]!;
        pile.el.hidden = false;
        pile.set(0);
        return new Promise<void>((resolve) => {
          this.later(this.paced(300) * i, () => {
            void pile.buildUp(s.chips[seat]!, stagger, drop, (at) => this.later(at * this.speed, () => audio.play('chips.stack'))).then(resolve);
          });
        });
      });
    this.stacksBuilt = true;
    await Promise.all(builds);
    this.guard();
  }

  /** Draw the stacks from the engine state. */
  private syncChips(): void {
    const s = this.state;
    for (const seat of SEATS) {
      const here = this.here(seat);
      this.stacks[seat]!.el.hidden = !here;
      this.spotEls[seat]!.classList.toggle('empty', !here);
      if (!this.stacksBuilt) continue;
      this.stacks[seat]!.set(here ? s.chips[seat]! - (seat === 0 ? this.pending : 0) : 0);
    }
    this.updateScores();
  }

  /** Show the player's chips in the meter, warn when low, and float the change (D-098). */
  private updateMeter(chips: number): void {
    if (!this.stacksBuilt && chips === 0) return;
    this.meter.hidden = false;
    const prev = this.meterShown;
    this.meterShown = chips;
    this.meterAmount.textContent = chips.toLocaleString('en-US');
    const low = chips < this.opts.stakes.minBet * 3;
    this.meter.classList.toggle('low', low && !this.betting);
    this.meterLabel.textContent = chips === 0 && !this.betting ? 'Out of chips' : low && !this.betting ? 'Running low!' : 'Your chips';
    this.meterBank.textContent = `${this.bank.balance().toLocaleString('en-US')} more KardCoins away from the table`;
    if (prev !== null && prev !== chips && !this.betting) {
      const d = chips - prev;
      const float = h('div', `meter-delta ${d > 0 ? 'plus' : 'minus'}`, `${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString('en-US')}`);
      this.meter.append(float);
      float.animate(
        [
          { transform: 'translate(-50%, 0)', opacity: 0 },
          { transform: 'translate(-50%, -24px)', opacity: 1, offset: 0.2 },
          { transform: 'translate(-50%, -70px)', opacity: 0 },
        ],
        { duration: this.ms(1400), easing: 'ease-out', fill: 'forwards' },
      ).finished.then(() => float.remove(), () => float.remove());
    }
  }

  /** Chips between a pile and the house's tray. */
  private toHouse(pile: ChipPile, from: layout.Point, amount: number): Promise<void> {
    pile.set(Math.max(0, pile.value - amount));
    return flyChips(this.chipLayer, amount, from, this.bl.rack, this.ms(BT.chipFlight), CHIP);
  }

  private async fromHouse(pile: ChipPile, to: layout.Point, amount: number): Promise<void> {
    await flyChips(this.chipLayer, amount, this.bl.rack, to, this.ms(BT.chipFlight), CHIP);
    pile.set(pile.value + amount);
  }

  private async toStack(seat: number, pile: ChipPile, from: layout.Point): Promise<void> {
    const amt = pile.value;
    if (amt <= 0) return;
    pile.set(0);
    await flyChips(this.chipLayer, amt, from, this.bl.stacks[seat]!, this.ms(BT.chipFlight), CHIP);
    this.stacks[seat]!.set(this.stacks[seat]!.value + amt);
  }

  private betSpot(seat: number, hand: number): layout.Point {
    const n = Math.max(1, this.state.hands[seat]!.length);
    return n > 1 ? BL.handBetSpot(this.bl, seat, hand, n) : this.bl.spots[seat]!;
  }

  // ------------------------------------------------------------------ animating a batch of events

  private async animate(events: readonly BjEvent[]): Promise<void> {
    const L = this.bl;
    let deal: Promise<unknown>[] = [];
    let k = 0;
    const settles: Extract<BjEvent, { type: 'settled' }>[] = [];
    // The opening deal goes out card after card without waiting for each to land; anything after it waits.
    let opening = events.some((e) => e.type === 'round_started');
    for (const e of events) {
      if (opening && e.type !== 'round_started' && e.type !== 'shuffled' && e.type !== 'card_dealt') {
        opening = false;
        await Promise.all(deal);
        deal = [];
        this.updateBadges();
      }
      switch (e.type) {
        case 'shuffled':
          this.showToast(e.midRound ? 'The dealer shuffles the discards' : 'A fresh shoe', 1600);
          audio.play('card.shuffle');
          this.discard.classList.remove('filled');
          await this.sleep(audio.hasCue('card.shuffle') ? 900 : 300);
          break;
        case 'card_dealt':
          if (opening) deal.push(this.dealCard(e, k++ * BT.dealStagger, BT.dealFlight));
          else {
            if (e.seat === blackjack.DEALER && this.holeFlipped) await this.sleep(this.paced(BT.dealerPause));
            await this.dealCard(e, 0, BT.hitFlight);
            this.updateBadges();
          }
          break;
        case 'insurance_offered':
          this.showToast('The dealer shows an Ace · Insurance?', 1800);
          break;
        case 'insurance':
          if (e.amount > 0) {
            if (e.seat !== 0) this.showToast(`${this.nameOf(e.seat)} takes insurance`, 1400);
            this.stacks[e.seat]!.set(this.stacks[e.seat]!.value - e.amount);
            audio.play('chips.bet');
            await flyChips(this.chipLayer, e.amount, L.stacks[e.seat]!, this.insuranceSpot(e.seat), this.ms(BT.chipFlight), CHIP);
            this.insurancePiles[e.seat]!.set(e.amount);
          }
          break;
        case 'dealer_peeked':
          if (!e.blackjack) {
            this.showToast('The dealer checks for Blackjack… no Blackjack', 1600);
            await this.sleep(500);
          }
          break;
        case 'insurance_settled': {
          const pile = this.insurancePiles[e.seat]!;
          const at = this.insuranceSpot(e.seat);
          if (e.won) {
            audio.play('chips.win');
            await this.fromHouse(pile, at, e.paid - e.amount);
            await this.toStack(e.seat, pile, at);
          } else await this.toHouse(pile, at, e.amount);
          break;
        }
        case 'turn':
          this.updateBadges();
          break;
        case 'split': {
          const hs = this.sprites[e.seat]!;
          hs.splice(e.newHand, 0, [hs[e.hand]!.pop()!]);
          this.bets[e.seat]!.splice(e.newHand, 0, undefined as unknown as ChipPile);
          this.badges[e.seat]!.splice(e.newHand, 0, undefined as unknown as HTMLElement);
          if (e.seat !== 0) this.showToast(`${this.nameOf(e.seat)} splits`, 1200);
          audio.play('card.place');
          await this.placeSeat(e.seat, 320);
          const pile = this.betPile(e.seat, e.newHand);
          this.stacks[e.seat]!.set(this.stacks[e.seat]!.value - e.amount);
          audio.play('chips.bet');
          await flyChips(this.chipLayer, e.amount, L.stacks[e.seat]!, this.betSpot(e.seat, e.newHand), this.ms(BT.chipFlight), CHIP);
          pile.set(e.amount);
          this.updateBadges();
          break;
        }
        case 'doubled': {
          if (e.seat !== 0) this.showToast(`${this.nameOf(e.seat)} doubles down`, 1200);
          const pile = this.betPile(e.seat, e.hand);
          this.stacks[e.seat]!.set(this.stacks[e.seat]!.value - e.amount);
          audio.play('chips.raise');
          await flyChips(this.chipLayer, e.amount, L.stacks[e.seat]!, this.betSpot(e.seat, e.hand), this.ms(BT.chipFlight), CHIP);
          pile.set(pile.value + e.amount);
          break;
        }
        case 'move':
          this.updateBadges();
          if (e.move === 'stand') await this.sleep(150);
          break;
        case 'surrendered': {
          const pile = this.betPile(e.seat, e.hand);
          const at = this.betSpot(e.seat, e.hand);
          this.showResult(e.seat, e.hand, 'surrender', 0);
          const bet = pile.value;
          await this.toHouse(pile, at, bet - e.refund);
          await this.toStack(e.seat, pile, at);
          break;
        }
        case 'busted': {
          this.updateBadges();
          this.showResult(e.seat, e.hand, 'bust', 0);
          const pile = this.betPile(e.seat, e.hand);
          await this.sleep(250);
          await this.toHouse(pile, this.betSpot(e.seat, e.hand), pile.value);
          break;
        }
        case 'hole_revealed':
          await this.sleep(this.paced(300));
          await this.flipHole();
          this.updateBadges();
          await this.sleep(this.paced(BT.dealerPause * 0.6));
          break;
        case 'dealer_done':
          this.updateBadges();
          if (e.blackjack) this.showToast('The dealer has Blackjack', 1800);
          else if (e.bust) this.showToast('The dealer busts!', 1800);
          await this.sleep(this.paced(400));
          break;
        case 'settled':
          settles.push(e);
          break;
        case 'round_over':
          await this.payOut(settles);
          this.recordRound(e.result);
          break;
        default:
          break;
      }
      this.guard();
    }
    await Promise.all(deal);
    this.updateBadges();
    this.markActive();
    this.talk(events);
    this.syncChips();
  }

  /** Every hand is paid at once: losses to the house, wins paid from it, then everything back to the stacks. */
  private async payOut(settles: readonly Extract<BjEvent, { type: 'settled' }>[]): Promise<void> {
    if (settles.some((e) => e.paid > e.bet)) audio.play('chips.win');
    else if (settles.some((e) => e.outcome === 'lose')) audio.play('chips.collect');
    await Promise.all(
      settles.map(async (e) => {
        const pile = this.betPile(e.seat, e.hand);
        const at = this.betSpot(e.seat, e.hand);
        if (e.outcome !== 'bust' && e.outcome !== 'surrender') this.showResult(e.seat, e.hand, e.outcome, e.paid - e.bet);
        if (e.outcome === 'lose') return this.toHouse(pile, at, pile.value);
        if (e.paid > e.bet) await this.fromHouse(pile, at, e.paid - e.bet);
        if (e.paid > 0) {
          await this.sleep(250);
          await this.toStack(e.seat, pile, at);
        }
      }),
    );
  }

  /** The player's results this round, for the session statistics. */
  private recordRound(r: blackjack.BjRoundResult): void {
    if (this.state.hands[0]!.length === 0) return;
    const net = r.net[0]!;
    if (net > 0) {
      this.session.roundsWon++;
      this.session.biggestWin = Math.max(this.session.biggestWin ?? 0, net);
    }
    this.session.blackjacks += r.hands.filter((x) => x.seat === 0 && x.outcome === 'blackjack').length;
  }

  // ------------------------------------------------------------------ between rounds

  /** Clear the table, let busted regulars buy more or leave, and check the player's chips. Returns false to leave. */
  private async afterRound(): Promise<boolean> {
    await this.sleep(this.paced(BT.afterRound));
    await this.sweep();
    await this.reseat();
    this.saveTable();
    if (!blackjack.canBet(this.state, 0) && !(await this.outOfChips())) return false;
    if (this.leaving) return false;
    if (this.opts.autoplay) await this.sleep(BT.demoNextRound);
    return true;
  }

  /** The round's cards go to the discard tray; bets and badges are cleared. */
  private async sweep(): Promise<void> {
    const all = this.allSprites();
    if (all.length) audio.play('card.collect');
    await Promise.all(all.map((sp) => sp.moveTo({ ...this.bl.discard, rot: 6, scale: 0.5 }, { duration: this.ms(BT.sweepFlight), easing: 'ease-in' })));
    for (const sp of all) sp.remove();
    if (all.length) this.discard.classList.add('filled');
    this.sprites = SEATS.map(() => []);
    this.dealerSprites = [];
    for (const piles of this.bets) for (const p of piles) p?.remove();
    this.bets = SEATS.map(() => []);
    for (const bs of this.badges) for (const b of bs) b?.remove();
    this.badges = SEATS.map(() => []);
    this.dealerBadge.hidden = true;
    this.holeFlipped = false;
    this.syncChips();
  }

  /** Regulars who can't cover the minimum bet buy more chips (chance = risk) or leave; another regular may sit down. */
  private async reseat(): Promise<void> {
    for (const seat of [1, 2, 3, 4]) {
      const c = this.seatsDef[seat];
      if (!c || !this.state.present[seat] || blackjack.canBet(this.state, seat)) continue;
      const more = this.seatRng() < c.traits.risk ? this.bank.regularRebuy(c.id) : null;
      if (more) {
        this.apply({ type: 'sit', seat, chips: more });
        this.showToast(`${c.nickname} buys more chips`, 1600);
        await this.buildStacks([seat]);
        continue;
      }
      this.say(dialogue.pokerCandidates([{ type: 'busted', seat }], { computerSeats: [seat], bigBet: 0 }));
      this.bank.regularLeaves(c.id);
      this.apply({ type: 'leave', seat });
      this.setSeatCharacter(seat, null);
      this.ais[seat] = null;
      this.showToast(`${c.nickname} leaves the table`, 1600);
      this.syncChips();
      await this.sleep(900);
      const here = [1, 2, 3, 4].flatMap((x) => (this.seatsDef[x] ? [this.seatsDef[x]!.id] : []));
      const next = this.bank.seatRegular([...here, c.id]);
      if (next) {
        this.setSeatCharacter(seat, next.character);
        this.apply({ type: 'sit', seat, chips: next.chips });
        this.ais[seat] = this.seatAi(seat);
        if (!this.session.regularIds.includes(next.character.id)) this.session.regularIds = [...this.session.regularIds, next.character.id];
        void audio.preloadVoices([next.character.id]);
        this.showToast(`${next.character.nickname} sits down`, 1600);
        this.say(dialogue.pokerCandidates([{ type: 'sat', seat, chips: next.chips }], { computerSeats: [seat], bigBet: 0 }));
        await this.buildStacks([seat]);
        this.syncChips();
        await this.sleep(400);
      }
    }
    this.syncChips();
  }

  private saveTable(): void {
    const regulars: Record<string, number> = {};
    for (const seat of [1, 2, 3, 4]) {
      const c = this.seatsDef[seat];
      if (c && this.state.present[seat]) regulars[c.id] = this.state.chips[seat]!;
    }
    this.bank.saveTable(this.state.chips[0]!, regulars);
  }

  /** The player can't cover the minimum bet: buy more, or leave. Returns true to keep playing. */
  private async outOfChips(): Promise<boolean> {
    if (this.opts.autoplay) return false;
    const st = this.opts.stakes;
    const left = this.state.chips[0]!;
    const can = this.bank.balance() >= st.minBuyIn;
    const amount = Math.min(this.bank.balance(), st.buyIn);
    this.say(dialogue.pokerCandidates([{ type: 'busted', seat: 0 }], { computerSeats: SEATS.filter((s) => s !== 0 && this.here(s)), bigBet: 0 }));
    const panel = h('div', 'dialog');
    panel.append(
      h('h2', '', left === 0 ? "You're out of chips" : `${left} chips won't cover the ${st.minBet} minimum`),
      h('p', 'dialog-text', can ? `Buy ${amount.toLocaleString('en-US')} more chips from your ${this.bank.balance().toLocaleString('en-US')} KardCoins?` : `You need at least ${st.minBuyIn} KardCoins to buy more chips. Win some in the other games and come back!`),
    );
    const row = h('div', 'dialog-buttons');
    const leave = h('button', 'big-button secondary', 'Leave table');
    const buy = h('button', 'big-button', `Buy ${amount.toLocaleString('en-US')} chips`);
    buy.disabled = !can;
    row.append(leave, buy);
    panel.append(row);
    this.showOverlay(panel);
    const yes = await this.waitForPlayer<boolean>((resolve) => {
      onTap(leave, () => resolve(false));
      onTap(buy, () => {
        if (!buy.disabled) resolve(true);
      });
    });
    this.closeOverlay();
    if (!yes) return false;
    const chips = this.bank.rebuy();
    if (!chips) return false;
    this.session.broughtIn += chips;
    this.apply({ type: 'sit', seat: 0, chips });
    await this.buildStacks([0]);
    this.syncChips();
    this.saveTable();
    return true;
  }

  /** ☰ → Leave table: while betting at once; during a round, after it (standing on every hand). */
  private askToLeave(): void {
    this.resumeFromMenu();
    if (this.betting) {
      this.clearBetQuietly();
      this.pick('leave');
      return;
    }
    this.leaving = true;
    this.showToast("You'll leave after this round", 2200);
    if (this.choose) this.pick(this.state.phase === 'insurance' ? 'no' : 'stand');
  }

  private clearBetQuietly(): void {
    this.pending = 0;
    this.betPile(0, 0).set(0);
    this.syncChips();
  }

  /** Cash out and show what the player takes home. */
  private leaveTable(): void {
    this.setActions(null);
    if (this.pending > 0) this.clearBetQuietly();
    this.saveTable();
    const r = this.bank.cashOut(this.session);
    const won = r.net >= 0;
    audio.play(won ? 'game.win' : 'game.lose');
    const panel = h('div', 'dialog');
    panel.append(h('h2', '', won ? (r.net > 0 ? 'Nice session!' : 'Breaking even') : 'Better luck next time'));
    const box = h('div', 'award');
    const top = h('div', 'award-top');
    const amount = h('span', `award-amount${won ? '' : ' minus'}`, won ? '+0' : '−0');
    top.append(h('span', 'coin-icon large', 'K'), amount, h('span', 'coin-label', 'KardCoins'));
    const rounds = this.session.roundsPlayed;
    const bj = this.session.blackjacks;
    const detail = [
      `Sat down with ${this.session.broughtIn.toLocaleString('en-US')}, left with ${r.cashed.toLocaleString('en-US')}`,
      `${rounds} round${rounds === 1 ? '' : 's'}, won ${this.session.roundsWon}`,
      ...(bj > 0 ? [`${bj} Blackjack${bj === 1 ? '' : 's'}`] : []),
    ].join(' · ');
    box.append(top, h('div', 'award-detail', detail), h('div', 'award-balance', `Balance: ${r.balance.toLocaleString('en-US')} KardCoins`));
    panel.append(box);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1200);
      const v = Math.round(Math.abs(r.net) * (1 - (1 - t) ** 3)).toLocaleString('en-US');
      amount.textContent = won ? `+${v}` : `−${v}`;
      if (t < 1 && this.alive) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    if (r.net !== 0) audio.play('chips.win');
    const row = h('div', 'dialog-buttons');
    const again = h('button', 'big-button', 'Play again');
    const menu = h('button', 'big-button secondary', 'Main menu');
    onTap(again, () => this.base.onExit('again'));
    onTap(menu, () => this.base.onExit('menu'));
    row.append(again, menu);
    panel.append(row);
    this.showOverlay(panel);
  }
}

interface ActionButton {
  label: string;
  enabled: boolean;
  primary?: boolean;
  hinted?: boolean;
  onTap(): void;
}

/** "an Ace", "a 7", "a King". */
function upName(card: Card): string {
  const names: Record<string, string> = { A: 'an Ace', K: 'a King', Q: 'a Queen', J: 'a Jack', T: 'a 10', '8': 'an 8' };
  return names[card[0]!] ?? `a ${card[0]}`;
}

export type { CharacterDef };
