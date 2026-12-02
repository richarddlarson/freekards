/**
 * The solitaire table (spec 20 §8): Klondike, FreeCell, Spider, Pyramid, and Golf on one table.
 * Every card has a sprite; after each move the sprites fly to where the layout module puts them.
 * The player taps a card to send it to its best place, or drags it (and the cards on it) to a pile.
 * A bar at the bottom shows moves and time, with Undo, Hint, and (when possible) Finish. One
 * character may watch and comment (spec 20 §10). Game state is only changed through engine actions.
 */
import { dialogue, solitaire, solitaireLayout, type layout, type rules } from '../../logic/index.js';
import { preloadCardImages } from '../content.js';
import { audio } from '../audio.js';
import { h, onTap } from '../stage.js';
import { CardSprite } from './card-sprite.js';
import { playFireworks } from './fireworks.js';
import { Cancelled, TableBase, type AwardView, type TableOptions } from './table-base.js';

type State = solitaire.SolitaireState;
type Move = solitaire.SolitaireMove;
type CardKey = solitaire.CardKey;

/** What the table reports when a game ends: won, or given up / stuck (spec 20 §9). */
export interface SolitaireGameResult {
  variant: solitaire.SolitaireVariant;
  won: boolean;
  done: number;
  total: number;
  seconds: number;
  moves: number;
}

export interface SolitaireRecord {
  award: AwardView;
  newBestTime: boolean;
}

export interface SolitaireTableOptions extends Omit<TableOptions, 'opponents' | 'difficulty'> {
  variant: solitaire.SolitaireVariant;
  /** The character watching, or null to play alone (spec 16 §7). */
  commentator: dialogue.CharacterDef | null;
  /** Record a finished game; returns the award to show, or null (no player, or a demo). */
  onGameFinished(g: SolitaireGameResult): SolitaireRecord | null;
  /** While a card is dragged, the card or place it would go on glows (spec 20 §8.3, D-108). */
  highlightMatches?: boolean;
}

/** Spec 20 §8.4 timings (ms). */
export const SOLITAIRE_TIMING = {
  dealStagger: 22,
  dealFlight: 300,
  /** A Finish plays one card to the foundations every this many ms. */
  finishStep: 110,
  finishFlight: 200,
  hintGlow: 1500,
  /** Waiting before an idle comment, and between them (longer than other games: solitaire players think). */
  idleFirst: 45000,
  idleRepeat: 90000,
  /** The automatic player's pause between moves in a demo. */
  autoStep: 420,
};
const ST = SOLITAIRE_TIMING;

const GAME_TITLE: Record<solitaire.SolitaireVariant, string> = {
  'klondike-1': 'Klondike · Draw 1',
  'klondike-3': 'Klondike · Draw 3',
  freecell: 'FreeCell',
  'spider-1': 'Spider · 1 suit',
  'spider-2': 'Spider · 2 suits',
  'spider-4': 'Spider · 4 suits',
  pyramid: 'Pyramid',
  golf: 'Golf',
};

const RULES: Record<solitaire.SolitaireGame, rules.RulesGame> = {
  klondike: 'klondike',
  freecell: 'freecell',
  spider: 'spider',
  pyramid: 'pyramid',
  golf: 'golf',
};

interface Gesture {
  pointerId: number;
  key: CardKey | null;
  pile: string;
  index: number;
  start: layout.Point;
  /** Offsets from the pointer to each dragged card's center. */
  grab: { key: CardKey; dx: number; dy: number }[];
  dragging: boolean;
  handled: boolean;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export class SolitaireTable extends TableBase {
  protected readonly rulesGame: rules.RulesGame;
  private state: State;
  private history: State[] = [];
  private L: solitaireLayout.SolitaireLayout;
  private readonly sprites = new Map<CardKey, CardSprite>();
  private readonly slots = new Map<string, HTMLDivElement>();
  private where = new Map<CardKey, { pile: string; index: number }>();
  private gesture: Gesture | null = null;
  /** The card or empty place glowing as the dragged cards' match (D-108). */
  private matchEl: HTMLElement | null = null;
  /** Pyramid: the card chosen first for a pair. */
  private selected: string | null = null;
  private over = false;
  private busy = true;
  private almostSaid = false;
  private stuckShown = false;
  private elapsedMs = 0;
  private started = false;
  private ticker = 0;
  private lastTick = 0;
  private idle = 0;
  private hintTimer = 0;

  private readonly bar = h('div', 'solitaire-bar');
  private readonly movesText = h('span', 'solitaire-stat');
  private readonly timeText = h('span', 'solitaire-stat');
  private readonly undoBtn = h('button', 'action-button inline secondary', 'Undo');
  private readonly hintBtn = h('button', 'action-button inline secondary', 'Hint');
  private readonly finishBtn = h('button', 'action-button inline', 'Finish');

  constructor(
    stage: ConstructorParameters<typeof TableBase>[0],
    private readonly opts: SolitaireTableOptions,
  ) {
    super(stage, { ...opts, difficulty: 'medium', opponents: opts.commentator ? [opts.commentator] : [] });
    this.state = solitaire.deal(opts.variant, opts.seed);
    this.rulesGame = RULES[this.state.game];
    this.L = solitaireLayout.solitaireLayout(stage.vp, this.state);
    this.init();
  }

  // ------------------------------------------------------------------ TableBase hooks

  protected buildScorePanel(): void {}
  protected updateScores(): void {}

  protected portraitSpot(): { point: layout.Point; bubbleSide: 'left' | 'right' } {
    return { point: this.L.commentator, bubbleSide: 'right' };
  }

  protected override buildTable(): void {
    this.root.classList.add('solitaire-table');
    this.youPlate.hidden = true;
    for (const p of this.state.piles) {
      if (p.kind === 'pyramid' || (this.state.game === 'spider' && p.kind === 'foundation' && p.id !== 'f0')) continue;
      // Empty foundations show where an Ace goes; an empty Klondike column, that only a King fits (spec 20 §8.2).
      const mark =
        p.kind === 'foundation' && this.state.game !== 'spider' && this.state.game !== 'pyramid'
          ? 'A'
          : p.kind === 'tableau' && this.state.game === 'klondike'
            ? 'K'
            : undefined;
      const slot = h('div', `pile-slot ${p.kind}`, mark);
      slot.dataset['pile'] = p.id;
      this.slots.set(p.id, slot);
      this.cardLayer.append(slot);
    }
    const title = h('span', 'solitaire-title', GAME_TITLE[this.opts.variant]);
    onTap(this.undoBtn, () => this.undo());
    onTap(this.hintBtn, () => this.showHint());
    onTap(this.finishBtn, () => void this.finish());
    this.bar.append(title, this.movesText, this.timeText, this.undoBtn, this.hintBtn, this.finishBtn);
    this.root.append(this.bar);
    this.cardLayer.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.cardLayer.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.cardLayer.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.cardLayer.addEventListener('pointercancel', () => this.cancelGesture());
    this.onDestroy = () => {
      clearInterval(this.ticker);
      clearTimeout(this.idle);
      clearTimeout(this.hintTimer);
    };
  }

  protected relayoutTable(): void {
    this.L = solitaireLayout.solitaireLayout(this.stage.vp, this.state);
    this.place(this.bar, this.L.bar);
    for (const [id, slot] of this.slots) {
      const a = this.L.anchors[id];
      if (a) this.place(slot, a);
    }
    this.place(this.toast, { x: this.L.center.x, y: this.L.center.y });
    void this.sync(0);
  }

  protected override settingsChanged(): void {
    const deck = this.prefs().cardDeck;
    for (const sp of this.sprites.values()) sp.setDeck(deck);
  }

  protected override menuExits(): { label: string; onTap(): void }[] {
    const exits = super.menuExits();
    if (this.state.moves > 0 && !this.over) exits.unshift({ label: 'Give up', onTap: () => this.giveUp() });
    return exits;
  }

  // ------------------------------------------------------------------ run

  async run(): Promise<void> {
    try {
      await Promise.all([preloadCardImages(), audio.preloadVoices(this.opts.commentator ? [this.opts.commentator.id] : [])]);
      this.createSprites();
      this.refresh();
      await this.dealAnimation();
      this.say(dialogue.solitaireCandidate('solitaire.start'));
      this.busy = false;
      this.refresh();
      this.restartIdle();
      if (this.base.autoplay) await this.autoplayLoop();
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }

  private createSprites(): void {
    const origin = this.L.anchors['stock'] ?? { x: this.L.center.x, y: this.L.height + 200 };
    const at: layout.Placement = { ...origin, rot: 0, scale: solitaireLayout.SOLITAIRE_LAYOUT.cardScale };
    for (const p of this.state.piles) {
      for (const key of p.cards) {
        const sp = new CardSprite(solitaire.keyCard(key), this.cardLayer, at, this.prefs().cardDeck);
        sp.el.dataset['key'] = key;
        this.sprites.set(key, sp);
      }
    }
  }

  /** Cards fly out row by row (the r-th card of every pile, then the next row), as they were dealt. */
  private async dealAnimation(): Promise<void> {
    audio.play('card.shuffle');
    await this.sleep(audio.hasCue('card.shuffle') ? 900 : 200);
    const spots = solitaireLayout.cardSpots(this.L, this.state);
    const dealt = this.state.piles.filter((p) => p.kind !== 'stock');
    const order: CardKey[] = [];
    const depth = Math.max(...dealt.map((p) => p.cards.length));
    for (let r = 0; r < depth; r++) for (const p of dealt) if (p.cards[r] !== undefined) order.push(p.cards[r]!);
    for (const p of this.state.piles.filter((x) => x.kind === 'stock')) {
      for (const k of p.cards) {
        const spot = spots.get(k)!;
        const sp = this.sprites.get(k)!;
        sp.setZ(spot.z);
        sp.jumpTo(spot.p);
      }
    }
    const moves = order.map((k, i) => {
      const spot = spots.get(k)!;
      const sp = this.sprites.get(k)!;
      sp.setZ(spot.z);
      if (i % 3 === 0) this.later(i * ST.dealStagger, () => audio.play('card.deal'));
      return sp.moveTo(spot.p, { duration: this.ms(ST.dealFlight), delay: this.ms(i * ST.dealStagger) }).then(() => sp.setFaceUp(spot.up));
    });
    await Promise.all(moves);
    this.guard();
  }

  /** Self-playing demo: follow the automatic player until it wins or gets stuck. */
  private async autoplayLoop(): Promise<void> {
    const seen = new Set(this.history.map(solitaire.positionKey));
    let stockRun = 0;
    while (!this.over) {
      await this.sleep(this.paced(ST.autoStep));
      seen.add(solitaire.positionKey(this.state));
      const m = solitaire.autoMove(this.state, stockRun, seen);
      if (!m) {
        await this.endGame(false);
        return;
      }
      stockRun = m.kind === 'stock' || m.kind === 'redeal' ? stockRun + 1 : 0;
      this.play(m);
    }
  }

  // ------------------------------------------------------------------ moves

  /** Apply a move from the player (or the demo player). Returns false if the engine refused it. */
  private play(m: Move): boolean {
    if (this.over) return false;
    const r = solitaire.apply(this.state, m);
    if (!r.ok) return false;
    this.history.push(this.state);
    const before = solitaire.progress(this.state);
    this.state = r.state;
    this.selected = null;
    this.stuckShown = false;
    if (!this.started) this.startClock();
    this.sounds(r.events);
    const after = solitaire.progress(this.state);
    const crossed =
      !this.almostSaid && after.done / after.total >= dialogue.ALMOST_THERE && before.done / before.total < dialogue.ALMOST_THERE;
    if (crossed) this.almostSaid = true;
    this.say(dialogue.solitaireCandidates(r.events, crossed));
    void this.sync(this.response().playFlight);
    this.refresh();
    this.restartIdle();
    if (this.state.won) void this.endGame(true);
    else if (!this.busy && solitaire.isStuck(this.state)) this.later(this.response().playFlight + 200, () => this.showStuck());
    return true;
  }

  private sounds(events: readonly solitaire.SolitaireEvent[]): void {
    const types = new Set(events.map((e) => e.type));
    if (types.has('run_completed') || types.has('paired') || types.has('to_foundation')) audio.play('card.collect');
    else if (types.has('drew')) audio.play('card.deal');
    else if (types.has('redealt')) audio.play('card.pass');
    else audio.play('card.place');
  }

  private undo(): void {
    if (this.busy || this.over || this.history.length === 0) return;
    this.state = this.history.pop()!;
    this.selected = null;
    this.stuckShown = false;
    audio.play('card.select');
    this.say(dialogue.solitaireCandidate('solitaire.undo'));
    void this.sync(this.response().resort);
    this.refresh();
    this.restartIdle();
  }

  private showHint(): void {
    if (this.busy || this.over) return;
    const seen = new Set([...this.history, this.state].map(solitaire.positionKey));
    const m = solitaire.hint(this.state, seen);
    this.restartIdle();
    if (!m) {
      this.showToast('No helpful moves left');
      return;
    }
    this.say(dialogue.solitaireCandidate('solitaire.hint'));
    const glow: HTMLElement[] = [];
    const topOf = (id: string) => {
      const p = solitaire.pile(this.state, id);
      const k = p.cards[p.cards.length - 1];
      return k ? this.sprites.get(k)!.el : this.slots.get(id);
    };
    if (m.kind === 'move') {
      const src = solitaire.pile(this.state, m.from);
      for (const k of src.cards.slice(-m.count)) glow.push(this.sprites.get(k)!.el);
      const t = topOf(m.to);
      if (t) glow.push(t);
    } else if (m.kind === 'pair') {
      for (const id of [m.a, m.b]) if (id) glow.push(topOf(id)!);
    } else {
      const t = topOf('stock');
      if (t) glow.push(t);
    }
    for (const el of this.root.querySelectorAll('.hint')) el.classList.remove('hint');
    for (const el of glow) el.classList.add('hint');
    clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => glow.forEach((el) => el.classList.remove('hint')), ST.hintGlow);
  }

  /** Play every remaining card to the foundations, one at a time (spec 20 §7.3). */
  private async finish(): Promise<void> {
    if (this.busy || this.over || !solitaire.canFinish(this.state)) return;
    this.busy = true;
    this.refresh();
    try {
      for (let m = solitaire.finishMove(this.state); m && !this.over; m = solitaire.finishMove(this.state)) {
        const r = solitaire.apply(this.state, m);
        if (!r.ok) break;
        this.history.push(this.state);
        this.state = r.state;
        audio.play('card.collect');
        void this.sync(ST.finishFlight);
        this.refresh();
        await this.sleep(ST.finishStep);
      }
    } finally {
      this.busy = false;
    }
    if (this.state.won) await this.endGame(true);
    else this.refresh();
  }

  private giveUp(): void {
    // Close the pause menu first; the game-over dialog replaces it.
    this.resumeFromMenu();
    this.say(dialogue.solitaireCandidate('solitaire.gave_up'));
    void this.endGame(false);
  }

  private showStuck(): void {
    if (this.over || this.busy || this.stuckShown || this.overlay || !solitaire.isStuck(this.state)) return;
    this.stuckShown = true;
    this.say(dialogue.solitaireCandidate('solitaire.stuck'));
    const panel = h('div', 'dialog');
    panel.append(
      h('h2', '', 'No more moves'),
      h('p', 'dialog-note', 'There are no helpful moves left. Undo some moves to try another way, or end this game.'),
    );
    const row = h('div', 'dialog-buttons');
    const undo = h('button', 'big-button secondary', 'Undo');
    const keep = h('button', 'big-button secondary', 'Keep playing');
    const end = h('button', 'big-button', 'End game');
    onTap(undo, () => {
      this.closeOverlay();
      this.undo();
    });
    onTap(keep, () => this.closeOverlay());
    onTap(end, () => {
      this.closeOverlay();
      void this.endGame(false);
    });
    if (this.history.length > 0) row.append(undo);
    // Where the engine knows for certain there's nothing left to do, playing on is pointless.
    if (this.state.game === 'klondike' || this.state.game === 'spider') row.append(keep);
    row.append(end);
    panel.append(row);
    this.showOverlay(panel);
  }

  private async endGame(won: boolean): Promise<void> {
    if (this.over) return;
    this.over = true;
    this.stopClock();
    clearTimeout(this.idle);
    this.refresh();
    const p = solitaire.progress(this.state);
    const result: SolitaireGameResult = {
      variant: this.opts.variant,
      won,
      done: p.done,
      total: p.total,
      seconds: Math.floor(this.elapsedMs / 1000),
      moves: this.state.moves,
    };
    const rec = this.opts.onGameFinished(result);
    await this.sleep(won ? 500 : 300).catch(() => undefined);
    if (!this.alive) return;
    // A win is celebrated with fireworks before the dialog (spec 20 §8.5, D-107).
    if (won)
      await playFireworks({
        root: this.root,
        width: this.stage.vp.width,
        height: this.stage.vp.height,
        scale: this.stage.vp.scale,
        alive: () => this.alive,
      });
    if (!this.alive) return;
    const box = h('div', 'solitaire-result');
    box.append(h('div', 'solitaire-result-line', `Time ${formatTime(result.seconds)} · ${result.moves} moves`));
    if (!won) box.append(h('div', 'solitaire-result-line', `${p.done} of ${p.total} cards cleared`));
    if (rec?.newBestTime) box.append(h('div', 'solitaire-result-line best', 'New best time!'));
    this.showGameOver(won ? 'You win!' : 'Game over', box, rec?.award ?? null, won);
  }

  // ------------------------------------------------------------------ clock and idle comments

  private startClock(): void {
    this.started = true;
    this.lastTick = performance.now();
    this.ticker = window.setInterval(() => this.tick(), 250);
  }

  private stopClock(): void {
    this.tick();
    clearInterval(this.ticker);
  }

  private tick(): void {
    const now = performance.now();
    // The clock stops while the game is paused or a dialog is open.
    if (!this.isPaused && !this.overlay && !this.over) this.elapsedMs += now - this.lastTick;
    this.lastTick = now;
    this.timeText.textContent = `Time ${formatTime(this.elapsedMs / 1000)}`;
  }

  private restartIdle(): void {
    clearTimeout(this.idle);
    if (this.over || !this.opts.commentator) return;
    const fire = () => {
      this.say(dialogue.idleCandidates());
      this.idle = window.setTimeout(fire, ST.idleRepeat);
    };
    this.idle = window.setTimeout(fire, ST.idleFirst);
  }

  // ------------------------------------------------------------------ drawing

  private refresh(): void {
    this.where = new Map();
    for (const p of this.state.piles) p.cards.forEach((k, index) => this.where.set(k, { pile: p.id, index }));
    this.movesText.textContent = `Moves ${this.state.moves}`;
    if (!this.started) this.timeText.textContent = 'Time 0:00';
    const live = !this.busy && !this.over;
    this.undoBtn.disabled = !live || this.history.length === 0;
    this.hintBtn.disabled = !live;
    this.finishBtn.hidden = !solitaire.canFinish(this.state) || this.over;
    this.finishBtn.disabled = !live;
    // The stock's empty place shows whether it can be turned over again.
    const stock = this.slots.get('stock');
    if (stock) {
      const redeal = solitaire.redealError(this.state) === null;
      stock.classList.toggle('redeal', redeal);
      stock.textContent = redeal ? '↻' : '';
    }
    for (const sp of this.sprites.values())
      sp.el.classList.toggle('selected', this.selected !== null && this.where.get(sp.el.dataset['key']!)?.pile === this.selected);
  }

  private sync(duration: number, only?: ReadonlySet<CardKey>): Promise<unknown> {
    const spots = solitaireLayout.cardSpots(this.L, this.state);
    const moves: Promise<void>[] = [];
    for (const [key, spot] of spots) {
      if (only && !only.has(key)) continue;
      const sp = this.sprites.get(key);
      if (!sp) continue;
      sp.setZ(spot.z);
      sp.setFaceUp(spot.up);
      moves.push(sp.moveTo(spot.p, { duration: this.ms(duration) }));
    }
    return Promise.all(moves);
  }

  // ------------------------------------------------------------------ touch, pen, and mouse

  private toLogical(e: PointerEvent): layout.Point {
    const r = this.stage.el.getBoundingClientRect();
    const k = this.stage.vp.scale;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }

  /** Cards that move with a press on `key`: it and everything on top of it in its pile. */
  private dragGroup(pileId: string, index: number): CardKey[] {
    const p = solitaire.pile(this.state, pileId);
    if (index < p.down) return [];
    if (p.kind === 'stock' || (p.kind === 'foundation' && this.state.game !== 'klondike')) return [];
    if (p.kind !== 'tableau' && index !== p.cards.length - 1) return [];
    if (p.kind === 'pyramid' || (p.kind === 'waste' && this.state.game === 'pyramid'))
      return solitaire.pyramidAvailable(this.state, pileId) ? [p.cards[index]!] : [];
    if (this.state.game === 'golf' && (p.kind !== 'tableau' || index !== p.cards.length - 1)) return [];
    return p.cards.slice(index);
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.gesture || this.busy || this.over || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const target = e.target as HTMLElement;
    const key = target.closest<HTMLElement>('.card')?.dataset['key'] ?? null;
    const slotPile = target.closest<HTMLElement>('.pile-slot')?.dataset['pile'];
    const pos = key ? this.where.get(key) : slotPile ? { pile: slotPile, index: -1 } : undefined;
    if (!pos) return;
    const at = this.toLogical(e);
    const group = key ? this.dragGroup(pos.pile, pos.index) : [];
    const grab = group.map((k) => {
      const pl = this.sprites.get(k)!.place;
      return { key: k, dx: pl.x - at.x, dy: pl.y - at.y };
    });
    this.gesture = { pointerId: e.pointerId, key, pile: pos.pile, index: pos.index, start: at, grab, dragging: false, handled: false };
    try {
      this.cardLayer.setPointerCapture(e.pointerId);
    } catch {
      /* the gesture still works without capture */
    }
    if (this.response().tapOn === 'press') {
      this.gesture.handled = true;
      this.tapped(pos.pile, pos.index, key);
    }
  }

  private onPointerMove(e: PointerEvent): void {
    const g = this.gesture;
    if (!g || g.pointerId !== e.pointerId || g.handled || g.grab.length === 0) return;
    const at = this.toLogical(e);
    if (!g.dragging) {
      if (Math.hypot(at.x - g.start.x, at.y - g.start.y) < 12) return;
      g.dragging = true;
      g.grab.forEach((c, i) => this.sprites.get(c.key)!.setZ(900 + i));
    }
    for (const c of g.grab) {
      const sp = this.sprites.get(c.key)!;
      sp.jumpTo({ ...sp.place, x: at.x + c.dx, y: at.y + c.dy });
    }
    if (this.opts.highlightMatches) this.showMatch(this.dropMove(g, this.sprites.get(g.grab[0]!.key)!.place));
  }

  /**
   * Glow on what the dragged cards would go onto if let go now: the top card of that pile, or its
   * empty place; a Pyramid partner card; for a Pyramid King, the discard pile. Null clears it.
   */
  private showMatch(m: Move | null): void {
    let el: HTMLElement | null = null;
    const id = m?.kind === 'move' ? m.to : m?.kind === 'pair' ? (m.b ?? solitaire.pilesOf(this.state, 'foundation')[0]?.id ?? null) : null;
    if (id) {
      const p = solitaire.pile(this.state, id);
      const k = p.cards[p.cards.length - 1];
      el = (k ? this.sprites.get(k)?.el : this.slots.get(id)) ?? null;
    }
    if (el === this.matchEl) return;
    this.matchEl?.classList.remove('match');
    el?.classList.add('match');
    this.matchEl = el;
  }

  private onPointerUp(e: PointerEvent): void {
    const g = this.gesture;
    if (!g || g.pointerId !== e.pointerId) return;
    this.gesture = null;
    this.showMatch(null);
    if (g.handled) return;
    if (!g.dragging) {
      this.tapped(g.pile, g.index, g.key);
      return;
    }
    const lead = this.sprites.get(g.grab[0]!.key)!.place;
    const m = this.dropMove(g, lead);
    if (!m || !this.play(m)) void this.sync(this.response().resort);
  }

  private cancelGesture(): void {
    this.gesture = null;
    this.showMatch(null);
    void this.sync(this.response().resort);
  }

  /** The legal move for cards dropped with their first card's center at `p`: the nearest pile that takes them. */
  private dropMove(g: Gesture, p: layout.Point): Move | null {
    const spots = solitaireLayout.cardSpots(this.L, this.state);
    const count = g.grab.length;
    let best: { m: Move; d: number } | null = null;
    for (const pile of this.state.piles) {
      if (pile.id === g.pile) continue;
      const t = solitaireLayout.pileTop(this.L, this.state, spots, pile.id);
      if (!t) continue;
      const d = Math.hypot(p.x - t.x, p.y - t.y);
      if (d > this.L.cardH * 0.8) continue;
      let m: Move | null = null;
      if (this.state.game === 'pyramid') {
        if (pile.kind === 'foundation' && solitaire.pairError(this.state, g.pile, null) === null) m = { kind: 'pair', a: g.pile, b: null };
        else if (solitaire.pairError(this.state, g.pile, pile.id) === null) m = { kind: 'pair', a: g.pile, b: pile.id };
      } else if (solitaire.moveError(this.state, g.pile, count, pile.id) === null) {
        m = { kind: 'move', from: g.pile, count, to: pile.id };
      }
      if (m && (!best || d < best.d)) best = { m, d };
    }
    return best?.m ?? null;
  }

  /** A tap on a card (or an empty pile's place when `key` is null). */
  private tapped(pileId: string, index: number, key: CardKey | null): void {
    if (this.busy || this.over) return;
    const pile = solitaire.pile(this.state, pileId);
    if (pile.kind === 'stock') {
      if (!this.play({ kind: 'stock' }) && !this.play({ kind: 'redeal' })) {
        if (key) this.sprites.get(key)?.shake();
        else if (solitaire.stockError(this.state)?.startsWith('fill')) this.showToast('Fill every column before dealing');
      }
      return;
    }
    if (!key) return;
    if (this.state.game === 'pyramid') {
      this.pyramidTap(pileId, key);
      return;
    }
    const m = solitaire.tapMove(this.state, pileId, index);
    if (!m || !this.play(m)) this.sprites.get(key)?.shake();
  }

  private pyramidTap(pileId: string, key: CardKey): void {
    if (!solitaire.pyramidAvailable(this.state, pileId)) {
      this.sprites.get(key)?.shake();
      return;
    }
    if (solitaire.pairError(this.state, pileId, null) === null) {
      this.play({ kind: 'pair', a: pileId, b: null });
      return;
    }
    if (this.selected && this.selected !== pileId && solitaire.pairError(this.state, this.selected, pileId) === null) {
      this.play({ kind: 'pair', a: this.selected, b: pileId });
      return;
    }
    this.selected = this.selected === pileId ? null : pileId;
    audio.play('card.select');
    this.refresh();
  }
}
