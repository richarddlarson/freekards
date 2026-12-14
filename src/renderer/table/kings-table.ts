/**
 * The Kings Corners table (spec 21 §6): the cross of eight piles around the stock, the computer
 * players around the edge (as in Hearts), and the player's hand at the bottom with an action bar.
 * Every card has a sprite for the whole hand; after each action every card moves to its place for
 * the new state. Game state is only changed through engine actions.
 */
import { DISPLAY_SUIT_ORDER, dialogue, handOrder, kings, kingsLayout, layout, suitOf, type Card, type profile } from '../../logic/index.js';
import { h, onTap } from '../stage.js';
import { CardSprite } from './card-sprite.js';
import { HandArranger, REORDER_SLIDE } from './hand-arranger.js';
import { audio } from '../audio.js';
import { Cancelled, DIFFICULTY_NAMES, T, TableBase, type AwardView, type TableOptions } from './table-base.js';
import { cardName } from './gin-table.js';

type PileIndex = kings.PileIndex;

export interface KingsTableOptions extends TableOptions {
  players: 2 | 3 | 4;
  targetScore: 25 | 50 | null;
  draw: kings.DrawTiming;
  mustPlay: boolean;
  /** Draw at end of turn: drawing is required even after playing a card (D-138). */
  mustDraw: boolean;
  /** Called once when a game finishes (never for abandoned games). Returns the award to show, if any. */
  onGameFinished?(result: KingsGameResult): KingsAward | null;
}

/** What the table reports about the player's game (spec 15 §2). */
export interface KingsGameResult {
  finalScores: number[];
  handsPlayed: number;
  handsWon: number;
  kingsCornered: number;
}

export interface KingsAward {
  payout: profile.KingsPayout;
  profile: { coins: number };
}

interface CardSpot {
  p: layout.Placement;
  up: boolean;
  z: number;
}

type Selection = { card: Card } | { pile: PileIndex } | null;

/** What the player chose on their turn: an engine action, or taking back their last play or pile move (D-147). */
type Choice = kings.KingsAction | { type: 'undo' };

/** The table as it was before one of the player's plays or pile moves this turn (D-147). */
interface UndoPoint {
  state: kings.KingsState;
  kingsCornered: number;
}

interface Gesture {
  pointerId: number;
  card: Card;
  start: layout.Point;
  grab: layout.Point;
  dragging: boolean;
  /** The press already acted (Card response: Instant); release does nothing. */
  handled: boolean;
  /** A dragged hand card that can be played: dropping it on a glowing pile plays it. */
  play: boolean;
  /** Dragging a whole foundation pile (D-125): which one, and where its anchor sits relative to the pointer. */
  pile: PileIndex | null;
  pileGrab: layout.Point;
}

const PLACE = ['1st', '2nd', '3rd', '4th'];
const KL = kingsLayout.KINGS_LAYOUT;

export class KingsTable extends TableBase {
  protected readonly rulesGame = 'kings-corners' as const;
  private state: kings.KingsState;
  private readonly ais: (kings.KingsAi | null)[];
  private kl: kingsLayout.KingsLayout;
  private readonly sprites = new Map<Card, CardSprite>();
  private readonly slots: HTMLDivElement[] = [];
  private readonly actionBar = h('div', 'rummy-actions');
  private choose: ((a: Choice) => void) | null = null;
  /** The player's plays and pile moves this turn, newest last; emptied when their turn starts and ends (D-147). */
  private undoPoints: UndoPoint[] = [];
  private selection: Selection = null;
  private targets = new Set<PileIndex>();
  private reveal = false;
  private gesture: Gesture | null = null;
  /** The player's own order for their hand (D-142). */
  private readonly arranger = new HandArranger(() => void this.sync(this.response().resort));
  private readonly rows: { name: HTMLElement; cards: HTMLElement; score: HTMLElement }[] = [];
  private readonly scoreInfo = h('div', 'score-info');
  private readonly stats = { handsWon: 0, kingsCornered: 0 };

  constructor(
    stage: ConstructorParameters<typeof TableBase>[0],
    private readonly opts: KingsTableOptions,
  ) {
    super(stage, opts);
    this.state = kings.createKingsGame({
      seed: opts.seed,
      players: opts.players,
      draw: opts.draw,
      mustPlay: opts.mustPlay,
      mustDraw: opts.mustDraw,
      targetScore: opts.targetScore,
    });
    this.ais = Array.from({ length: opts.players }, (_, p) =>
      p === 0 && !opts.autoplay ? null : kings.createKingsAi(this.aiProfile(p), this.aiSeed(p)),
    );
    this.kl = kingsLayout.kingsLayout(stage.vp);
    this.init();
  }

  async run(): Promise<void> {
    try {
      await this.start();
      for (;;) {
        await this.deal();
        while (this.state.phase === 'play') await this.turn();
        await this.handOver();
        this.apply({ type: 'continue' });
        if (this.state.phase === 'game_over') {
          this.gameOver();
          return;
        }
      }
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }

  private apply(action: kings.KingsAction): kings.KingsEvent[] {
    const step = kings.applyKingsAction(this.state, action);
    this.state = step.state;
    for (const e of step.events) if (e.type === 'played' && e.player === 0 && e.kind === 'corner') this.stats.kingsCornered++;
    this.say(dialogue.kingsCandidates(step.events, this.computerSeats));
    this.updateScores();
    return step.events;
  }

  // ------------------------------------------------------------------ TableBase hooks

  protected portraitSpot(seat: number): { point: layout.Point; bubbleSide: 'left' | 'right' } {
    const s = this.lay.seats[kingsLayout.tableSeat(this.opts.players, seat)];
    return { point: s.portrait, bubbleSide: s.bubbleSide };
  }

  protected override buildTable(): void {
    this.root.classList.add('kings-table');
    this.actionBar.hidden = true;
    for (const p of kings.KINGS_PILES) {
      const slot = h('div', `pile-slot kings-slot${kings.isCorner(p) ? ' corner' : ''}`, kings.isCorner(p) ? 'K' : '');
      onTap(slot, () => this.pileTapped(p));
      this.slots[p] = slot;
      this.cardLayer.append(slot);
    }
    this.cardLayer.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.cardLayer.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.cardLayer.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.cardLayer.addEventListener('pointercancel', () => this.cancelGesture());
    this.root.append(this.actionBar, this.arranger.sortBtn);
  }

  protected relayoutTable(): void {
    this.kl = kingsLayout.kingsLayout(this.stage.vp);
    this.place(this.youPlate, this.kl.you);
    this.place(this.arranger.sortBtn, { x: this.kl.you.x, y: this.kl.you.y - layout.LAYOUT.sortButtonAbove });
    this.place(this.actionBar, this.kl.actionBar);
    this.slots.forEach((slot, p) => this.place(slot, this.kl.piles[p]!));
    // Toasts sit in the gap between the stock and the south pile.
    this.place(this.toast, { x: this.kl.center.x, y: this.kl.center.y + KL.toastBelow });
    void this.sync(0);
  }

  protected override settingsChanged(): void {
    const deck = this.prefs().cardDeck;
    for (const sp of this.sprites.values()) sp.setDeck(deck);
    this.arranger.checkSetting(this.prefs().cardOrder);
    void this.sync(this.response().resort);
  }

  protected buildScorePanel(): void {
    const t = this.opts.targetScore;
    this.scorePanel.append(h('div', 'score-title', t === null ? 'Kings Corners · 1 hand' : `Kings Corners · to ${t}`));
    const grid = h('div', 'score-grid');
    grid.append(h('span', 'score-head', ''), h('span', 'score-head', 'Cards'), h('span', 'score-head', 'Score'));
    for (let p = 0; p < this.opts.players; p++) {
      const name = h('span', 'score-name', this.nameOf(p));
      const cards = h('span', 'score-num', '0');
      const score = h('span', 'score-num total', '0');
      grid.append(name, cards, score);
      this.rows[p] = { name, cards, score };
    }
    this.scorePanel.append(grid, this.scoreInfo);
  }

  protected updateScores(): void {
    const s = this.state;
    this.rows.forEach((r, p) => {
      r.cards.textContent = String(s.hands[p]!.length);
      r.score.textContent = String(s.scores[p]);
    });
    this.scoreInfo.textContent = s.handNumber === 0 ? '' : `Hand ${s.handNumber} · Stock ${s.stock.length}`;
  }

  protected override turnChanged(seat: number | null): void {
    this.rows.forEach((r, p) => r.name.classList.toggle('turn', p === seat));
  }

  // ------------------------------------------------------------------ where every card goes

  /** The player's hand in display order: suits as spec 10 §1, Ace low, the Card order setting. */
  private sortedHand(): Card[] {
    const dir = this.prefs().cardOrder === 'low-right' ? -1 : 1;
    return [...this.state.hands[0]!].sort(
      (a, b) =>
        DISPLAY_SUIT_ORDER.indexOf(suitOf(a)) - DISPLAY_SUIT_ORDER.indexOf(suitOf(b)) || dir * (kings.kingsRank(a) - kings.kingsRank(b)),
    );
  }

  private layoutCards(): Map<Card, CardSpot> {
    const s = this.state;
    const out = new Map<Card, CardSpot>();
    s.stock.forEach((c, i) => out.set(c, { p: kingsLayout.stockPlacement(this.kl, i), up: false, z: 10 + i }));
    s.piles.forEach((pile, p) => {
      const chosen = this.selection && 'pile' in this.selection && this.selection.pile === p;
      pile.forEach((c, i) => {
        const at = kingsLayout.pilePlacement(this.kl, p as PileIndex, i, pile.length);
        out.set(c, { p: chosen ? { ...at, y: at.y - 18 } : at, up: true, z: 100 + i });
      });
    });
    const hand = this.arranger.order(this.sortedHand());
    const lifted = this.selection && 'card' in this.selection ? this.selection.card : null;
    hand.forEach((c, i) => out.set(c, { p: layout.handPlacement(this.lay, 0, i, hand.length, c === lifted), up: true, z: 400 + i }));
    for (let p = 1; p < s.players; p++) {
      const seat = kingsLayout.tableSeat(s.players, p);
      const cards = s.hands[p]!;
      cards.forEach((c, i) => out.set(c, { p: layout.handPlacement(this.lay, seat, i, cards.length), up: this.reveal, z: 300 + i }));
    }
    return out;
  }

  /** Move every card to its place. Empty piles show their outline; possible targets glow. */
  private sync(duration: number, stagger = 0): Promise<unknown> {
    const spots = this.layoutCards();
    const moves: Promise<void>[] = [];
    const held = this.gesture?.dragging && this.gesture.pile === null ? this.gesture.card : null;
    let k = 0;
    for (const [card, spot] of spots) {
      const sp = this.sprites.get(card);
      if (!sp || card === held) continue;
      sp.setZ(spot.z);
      sp.setFaceUp(spot.up);
      moves.push(sp.moveTo(spot.p, { duration: this.ms(duration), delay: stagger ? this.ms(k++ * stagger) : 0 }));
    }
    this.showTargets();
    return Promise.all(moves);
  }

  private showTargets(): void {
    const s = this.state;
    for (const sp of this.sprites.values()) sp.el.classList.remove('match');
    this.slots.forEach((slot, p) => {
      const empty = s.piles[p]!.length === 0;
      slot.hidden = !empty || s.phase === 'deal';
      slot.classList.toggle('match', empty && this.targets.has(p as PileIndex));
      if (!empty && this.targets.has(p as PileIndex)) this.sprites.get(s.piles[p]!.at(-1)!)?.el.classList.add('match');
    });
  }

  private resetSprites(): void {
    for (const sp of this.sprites.values()) sp.remove();
    this.sprites.clear();
    const at = kingsLayout.stockPlacement(this.kl, 0);
    const s = this.state;
    for (const c of [...s.stock, ...s.hands.flat(), ...s.piles.flat()])
      this.sprites.set(c, new CardSprite(c, this.cardLayer, at, this.prefs().cardDeck));
  }

  // ------------------------------------------------------------------ phases

  private async deal(): Promise<void> {
    this.reveal = false;
    this.clearSelection();
    this.arranger.reset();
    this.arranger.enabled = false;
    this.apply({ type: 'deal' });
    this.resetSprites();
    const s = this.state;
    const spots = this.layoutCards();
    audio.play('card.shuffle');
    await this.sleep(audio.hasCue('card.shuffle') ? 1500 : 0);
    const order: Card[] = [];
    for (let i = 0; i < kings.KINGS_HAND_SIZE; i++)
      for (let k = 0; k < s.players; k++) order.push(s.hands[(s.dealer + 1 + k) % s.players]![i]!);
    order.push(...kings.FOUNDATIONS.map((f) => s.piles[f]![0]!));
    const moves = order.map((card, k) => {
      const sp = this.sprites.get(card)!;
      const spot = spots.get(card)!;
      sp.setZ(spot.z + 500);
      this.later(k * T.dealStagger * 1.6, () => audio.play('card.deal'));
      return sp.moveTo(spot.p, { duration: this.ms(T.dealFlight), delay: this.ms(k * T.dealStagger * 1.6) });
    });
    await Promise.all(moves);
    this.guard();
    await this.sync(T.resort);
    this.arranger.enabled = !this.opts.autoplay;
    await this.sleep(300);
  }

  /** One player's whole turn. */
  private async turn(): Promise<void> {
    const p = this.state.turn;
    this.setTurn(p);
    const human = p === 0 && !this.opts.autoplay;
    if (human) await this.humanTurn();
    else await this.computerTurn(p);
    if (this.state.phase !== 'play') this.setTurn(null);
  }

  private async computerTurn(p: number): Promise<void> {
    const ai = this.ais[p]!;
    await this.think();
    for (let n = 0; this.state.phase === 'play' && this.state.turn === p; n++) {
      if (n > 80) throw new Error('Kings Corners: a computer turn did not finish');
      const a = ai.nextAction(this.state, p);
      const events = this.apply(a);
      await this.animate(events, T.playFlight + 120);
      if (this.state.phase === 'play' && this.state.turn === p) await this.sleep(this.paced(450));
    }
  }

  private async humanTurn(): Promise<void> {
    if (kings.mustDrawFirst(this.state)) {
      // Start-of-turn draw (spec 21 §2): taken for the player.
      await this.sleep(this.paced(250));
      await this.animate(this.apply({ type: 'draw', player: 0 }), this.response().playFlight);
    }
    // Only this turn's plays and pile moves can be taken back, never the start-of-turn draw (D-147).
    this.undoPoints = [];
    while (this.state.phase === 'play' && this.state.turn === 0) {
      this.refreshActions();
      const a = await this.waitForPlayer<Choice>((resolve) => (this.choose = resolve));
      this.clearSelection();
      this.setActions(null);
      if (a.type === 'undo') {
        await this.undo();
        continue;
      }
      if (a.type === 'play' || a.type === 'move') this.undoPoints.push({ state: this.state, kingsCornered: this.stats.kingsCornered });
      await this.animate(this.apply(a), this.response().playFlight);
    }
    this.undoPoints = [];
    this.setActions(null);
  }

  /** Put the table back as it was before the player's last play or pile move this turn (D-147). */
  private async undo(): Promise<void> {
    const back = this.undoPoints.pop();
    if (!back) return;
    this.state = back.state;
    this.stats.kingsCornered = back.kingsCornered;
    this.updateScores();
    audio.play('card.select');
    await this.sync(this.response().playFlight, 12);
  }

  /** Sounds and toasts for one action, then every card to its place. */
  private async animate(events: readonly kings.KingsEvent[], duration: number): Promise<void> {
    for (const e of events) {
      if (e.type === 'drew') audio.play('card.deal');
      if (e.type === 'played' || e.type === 'moved') audio.play('card.place');
      if (e.type === 'moved' && e.player !== 0) this.showToast(`${this.nameOf(e.player!)} moves a pile`);
    }
    await this.sync(duration, 12);
  }

  // ------------------------------------------------------------------ the player's turn

  private pick(a: Choice): void {
    const f = this.choose;
    this.choose = null;
    f?.(a);
  }

  private clearSelection(): void {
    this.selection = null;
    this.targets = new Set();
  }

  private setActions(prompt: string | null, buttons: { label: string; secondary?: boolean; onTap(): void }[] = []): void {
    this.actionBar.replaceChildren();
    this.actionBar.hidden = prompt === null && buttons.length === 0;
    if (prompt !== null) this.actionBar.append(h('div', 'rummy-prompt', prompt));
    for (const b of buttons) {
      const el = h('button', `action-button inline${b.secondary ? ' secondary' : ''}`, b.label);
      onTap(el, b.onTap);
      this.actionBar.append(el);
    }
  }

  /** The prompt and the finish buttons (spec 21 §7.3). */
  private refreshActions(): void {
    const s = this.state;
    const finish = kings.finishAction(s);
    // Draw at end of turn with the draw optional (D-138): once a card is played, the turn can end without drawing.
    const optional = finish === 'draw' && !s.mustDraw;
    const done = kings.mayEndWithoutDrawing(s);
    let prompt: string;
    if (this.selection && 'card' in this.selection) prompt = `Where does the ${cardName(this.selection.card)} go? Tap a glowing pile`;
    else if (this.selection) prompt = 'Move this pile where? Tap a glowing pile';
    else if (done) prompt = 'Keep playing, or tap Done with turn. Drawing a card is up to you';
    else if (optional) prompt = 'Play cards onto the piles, or draw a card to end your turn';
    else if (finish === 'draw') prompt = 'Play cards onto the piles, then draw a card to end your turn';
    else
      prompt = s.stock.length === 0 ? 'The stock is empty. Play what you can, then end your turn' : 'Play what you can, then end your turn';
    const buttons: { label: string; secondary?: boolean; onTap(): void }[] = [
      { label: finish === 'draw' ? 'Draw a card' : 'End turn', onTap: () => this.tryFinish(finish) },
    ];
    if (done) buttons.push({ label: 'Done with turn', onTap: () => this.tryFinish('end_turn') });
    if (this.undoPoints.length > 0) buttons.push({ label: 'Undo', secondary: true, onTap: () => this.tryUndo() });
    this.setActions(prompt, buttons);
  }

  private tryFinish(how: 'draw' | 'end_turn'): void {
    if (!this.choose) return;
    const s = this.state;
    if (kings.cannotFinishReason(s, 0)) {
      // Playable cards: Must be played. Show which card can still go somewhere.
      const plays = kings.legalPlays(s, 0);
      const card = plays.find((x) => s.piles[x.pile]!.length > 0 || kings.isCorner(x.pile))?.card;
      if (card) {
        this.sprites.get(card)?.shake();
        this.showToast(`Play the ${cardName(card)} first: every card that can be played must be`, 2600);
      } else {
        this.showToast('Fill the empty space first: every card that can be played must be', 2600);
        for (const x of plays) this.targets.add(x.pile);
        this.showTargets();
        this.later(1200, () => {
          this.targets.clear();
          this.showTargets();
        });
      }
      return;
    }
    this.pick({ type: how, player: 0 });
  }

  /** The Undo button: take back the last play or pile move (not while a card or pile is being dragged). */
  private tryUndo(): void {
    if (!this.choose || this.gesture?.dragging || this.undoPoints.length === 0) return;
    this.arranger.cancel();
    this.pick({ type: 'undo' });
  }

  /** A pile's targets, with several empty corners counted as one choice (any empty corner will do). */
  private choices(targets: readonly PileIndex[]): PileIndex[] {
    const corner = targets.find((p) => kings.isCorner(p) && this.state.piles[p]!.length === 0);
    return [...new Set(targets.map((p) => (kings.isCorner(p) && this.state.piles[p]!.length === 0 ? corner! : p)))];
  }

  private handCardTapped(card: Card): void {
    const s = this.state;
    if (this.selection && 'card' in this.selection && this.selection.card === card) {
      this.clearSelection();
      return this.afterSelect();
    }
    const targets = kings
      .legalPlays(s, 0)
      .filter((x) => x.card === card)
      .map((x) => x.pile);
    if (targets.length === 0) {
      this.clearSelection();
      this.afterSelect();
      this.sprites.get(card)?.shake();
      this.showToast(`The ${cardName(card)} doesn't fit anywhere right now`);
      return;
    }
    const choices = this.choices(targets);
    if (choices.length === 1) return this.pick({ type: 'play', player: 0, card, pile: choices[0]! });
    this.selection = { card };
    this.targets = new Set(targets);
    audio.play('card.select');
    this.afterSelect();
  }

  private pileTapped(p: PileIndex): void {
    if (!this.choose) return;
    const sel = this.selection;
    if (sel && this.targets.has(p)) {
      if ('card' in sel) return this.pick({ type: 'play', player: 0, card: sel.card, pile: p });
      return this.pick({ type: 'move', player: 0, from: sel.pile, to: p });
    }
    if (sel && 'pile' in sel && sel.pile === p) {
      this.clearSelection();
      return this.afterSelect();
    }
    const targets = kings
      .legalMoves(this.state, 0)
      .filter((m) => m.from === p)
      .map((m) => m.to);
    if (targets.length === 0) {
      const had = sel !== null;
      this.clearSelection();
      this.afterSelect();
      if (!had && this.state.piles[p]!.length > 0) {
        this.sprites.get(this.state.piles[p]![0]!)?.shake();
        this.showToast(
          kings.isCorner(p) ? 'Corner piles stay put. Play cards onto them from your hand' : "This pile can't move anywhere right now",
        );
      }
      return;
    }
    const choices = this.choices(targets);
    if (choices.length === 1) return this.pick({ type: 'move', player: 0, from: p, to: choices[0]! });
    this.selection = { pile: p };
    this.targets = new Set(targets);
    audio.play('card.select');
    this.afterSelect();
  }

  private afterSelect(): void {
    this.refreshActions();
    void this.sync(this.response().passToggle);
  }

  private cardTapped(card: Card): void {
    if (!this.choose) return;
    const s = this.state;
    if (s.hands[0]!.includes(card)) return this.handCardTapped(card);
    if (s.stock.includes(card)) {
      if (kings.finishAction(s) === 'draw') this.tryFinish('draw');
      return;
    }
    const p = s.piles.findIndex((pile) => pile.includes(card));
    if (p >= 0) this.pileTapped(p as PileIndex);
  }

  // ------------------------------------------------------------------ touch, pen, and mouse

  private toLogical(e: PointerEvent): layout.Point {
    const r = this.stage.el.getBoundingClientRect();
    const k = this.stage.vp.scale;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.gesture || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const card = (e.target as HTMLElement).closest<HTMLElement>('.card')?.dataset['card'] as Card | undefined;
    const sp = card ? this.sprites.get(card) : undefined;
    if (!card || !sp) return;
    const at = this.toLogical(e);
    const instant = this.response().tapOn === 'press';
    if (instant) {
      // The press acts at once; a hand card it didn't play can still be dragged to a new place (D-142).
      this.cardTapped(card);
      if (!this.state.hands[0]!.includes(card) || !this.arranger.enabled) return;
    }
    this.gesture = {
      pointerId: e.pointerId,
      card,
      start: at,
      grab: { x: at.x - sp.place.x, y: at.y - sp.place.y },
      dragging: false,
      handled: instant,
      play: false,
      pile: null,
      pileGrab: { x: 0, y: 0 },
    };
    try {
      this.cardLayer.setPointerCapture(e.pointerId);
    } catch {
      /* the gesture still works without capture */
    }
  }

  private onPointerMove(e: PointerEvent): void {
    const g = this.gesture;
    if (!g || g.pointerId !== e.pointerId) return;
    const at = this.toLogical(e);
    if (!g.dragging) {
      if (Math.hypot(at.x - g.start.x, at.y - g.start.y) < layout.LAYOUT.dragStart) return;
      if (this.state.hands[0]!.includes(g.card)) {
        const targets = this.choose
          ? kings
              .legalPlays(this.state, 0)
              .filter((x) => x.card === g.card)
              .map((x) => x.pile)
          : [];
        if (targets.length === 0 && !this.arranger.enabled) return;
        g.dragging = true;
        if (targets.length > 0) {
          g.play = true;
          this.selection = { card: g.card };
          this.targets = new Set(targets);
          this.showTargets();
        }
        if (this.arranger.enabled) this.arranger.start(g.card);
        this.sprites.get(g.card)?.setZ(900);
      } else {
        if (!this.choose || g.handled) return;
        // A foundation pile that can move: the whole pile follows the pointer (D-125).
        const p = this.state.piles.findIndex((pile) => pile.includes(g.card));
        if (p < 0) return;
        const targets = kings
          .legalMoves(this.state, 0)
          .filter((m) => m.from === p)
          .map((m) => m.to);
        if (targets.length === 0) return;
        g.dragging = true;
        g.pile = p as PileIndex;
        const anchor = this.kl.piles[p]!;
        g.pileGrab = { x: g.start.x - anchor.x, y: g.start.y - anchor.y };
        this.selection = { pile: g.pile };
        this.targets = new Set(targets);
        this.showTargets();
        this.state.piles[p]!.forEach((c, i) => this.sprites.get(c)?.setZ(900 + i));
      }
    }
    if (g.pile !== null) {
      const pile = this.state.piles[g.pile]!;
      const anchor = this.kl.piles[g.pile]!;
      const dx = at.x - g.pileGrab.x - anchor.x;
      const dy = at.y - g.pileGrab.y - anchor.y;
      pile.forEach((c, i) => {
        const home = kingsLayout.pilePlacement(this.kl, g.pile!, i, pile.length);
        this.sprites.get(c)?.jumpTo({ ...home, x: home.x + dx, y: home.y + dy });
      });
      return;
    }
    const place = { x: at.x - g.grab.x, y: at.y - g.grab.y, rot: 0, scale: 1 };
    this.sprites.get(g.card)?.jumpTo(place);
    if (this.arranger.drag && this.arranger.hover(this.reorderSlot(place))) void this.sync(REORDER_SLIDE);
  }

  /** The slot a hand card dragged to `p` would land in, or null if it is held up out of the hand (D-142). */
  private reorderSlot(p: layout.Point): number | null {
    if (layout.handPlacement(this.lay, 0, 0, 1).y - p.y >= layout.LAYOUT.dragPlayRise) return null;
    const n = this.state.hands[0]!.length;
    const xs = Array.from({ length: n }, (_, i) => layout.handPlacement(this.lay, 0, i, n).x);
    return handOrder.nearestSlot(xs, p.x);
  }

  private onPointerUp(e: PointerEvent): void {
    const g = this.gesture;
    if (!g || g.pointerId !== e.pointerId) return;
    this.gesture = null;
    if (!g.dragging) {
      if (!g.handled) this.cardTapped(g.card);
      return;
    }
    if (g.pile !== null) {
      // Dropped near a glowing pile: move there; anywhere else: the pile goes back.
      const at = this.toLogical(e);
      const to = kingsLayout.pileAt(this.kl, { x: at.x - g.pileGrab.x, y: at.y - g.pileGrab.y });
      if (to !== null && this.targets.has(to)) return this.pick({ type: 'move', player: 0, from: g.pile, to });
      this.clearSelection();
      this.afterSelect();
      return;
    }
    const sp = this.sprites.get(g.card);
    const pile = sp ? kingsLayout.pileAt(this.kl, sp.place) : null;
    if (g.play && this.choose && pile !== null && this.targets.has(pile)) {
      this.arranger.cancel();
      return this.pick({ type: 'play', player: 0, card: g.card, pile });
    }
    if (this.arranger.drag && this.arranger.drop(this.sortedHand(), this.prefs().cardOrder)) audio.play('card.select');
    if (g.play) {
      this.clearSelection();
      this.afterSelect();
    } else void this.sync(this.response().resort);
  }

  private cancelGesture(): void {
    const played = this.gesture?.dragging && this.gesture.play;
    this.gesture = null;
    this.arranger.cancel();
    if (played) {
      this.clearSelection();
      this.refreshActions();
    }
    void this.sync(this.response().resort);
  }

  // ------------------------------------------------------------------ results

  private async handOver(): Promise<void> {
    const r = this.state.lastHand!;
    if (r.outPlayer === 0) this.stats.handsWon++;
    this.setActions(null);
    this.showToast(
      r.endedBy === 'blocked'
        ? 'Nobody can play: the hand is over'
        : r.outPlayer === 0
          ? 'You went out!'
          : `${this.nameOf(r.outPlayer!)} went out!`,
      2200,
    );
    this.reveal = true;
    await this.sync(420);
    await this.sleep(this.paced(1600));
    const panel = h('div', 'dialog');
    panel.append(h('h2', '', `Hand ${this.state.handNumber} results`));
    const grid = h('div', 'results-grid kings');
    grid.style.gridTemplateColumns = '1fr repeat(4, auto)';
    grid.append(
      h('span', 'results-head', 'Player'),
      h('span', 'results-head', 'Cards left'),
      h('span', 'results-head', 'Kings'),
      h('span', 'results-head', 'This hand'),
      h('span', 'results-head', 'Total'),
    );
    for (let p = 0; p < this.state.players; p++) {
      const left = r.cardsLeft[p]!;
      const k = left.filter(kings.isKing).length;
      grid.append(
        h('span', 'results-name', this.nameOf(p)),
        h('span', 'results-num', String(left.length)),
        h('span', 'results-num', k ? String(k) : '—'),
        h('span', 'results-num', `+${r.points[p]}`),
        h('span', 'results-num total', String(this.state.scores[p])),
      );
    }
    panel.append(grid);
    panel.append(h('p', 'dialog-note', 'Each card left in a hand counts 1 point, and each King 10. Lowest score wins.'));
    await this.dialogWithButton(panel, kings.kingsGameOver(this.state) ? 'Final results' : 'Next hand');
  }

  private gameOver(): void {
    const s = this.state;
    const res = s.result!;
    const won = res.winners.includes(0);
    const award = this.opts.onGameFinished?.({ finalScores: [...s.scores], handsPlayed: s.handNumber, ...this.stats }) ?? null;
    let view: AwardView | null = null;
    if (award) {
      const p = award.payout;
      let detail = `${PLACE[p.place - 1]} place: ${p.placeCoins} × ${p.multiplier} (${DIFFICULTY_NAMES[this.opts.difficulty]})`;
      if (p.lengthFactor !== 1)
        detail += ` × ${p.lengthFactor} (${this.opts.targetScore === null ? 'one hand' : `to ${this.opts.targetScore}`})`;
      if (p.bonus) detail += ` · Going out +${p.bonus}`;
      view = { total: p.total, detail, balance: award.profile.coins };
    }
    const standings = h('div', 'results-grid');
    standings.style.gridTemplateColumns = 'auto 1fr auto';
    standings.append(h('span', 'results-head', 'Place'), h('span', 'results-head', 'Player'), h('span', 'results-head', 'Score'));
    const order = [...Array(s.players).keys()].sort((a, b) => s.scores[a]! - s.scores[b]!);
    for (const p of order) {
      standings.append(
        h('span', 'results-num', PLACE[res.places[p]! - 1]!),
        h('span', 'results-name', this.nameOf(p)),
        h('span', 'results-num total', String(s.scores[p])),
      );
    }
    const others = res.winners.filter((w) => w !== 0).map((w) => this.nameOf(w));
    const title = won
      ? res.winners.length > 1
        ? 'You tie for the win!'
        : 'You win!'
      : others.length > 1
        ? `${others.join(' and ')} tie for the win!`
        : `${others[0]} wins!`;
    this.showGameOver(title, standings, view, won);
  }
}
