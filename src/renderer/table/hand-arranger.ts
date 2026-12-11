/**
 * The player's own order for their hand (spec 16 §2.1, D-142), shared by every table with a hand:
 * the custom order, the card being dragged to a new place with the slot it would land in, and the
 * Sort button that puts the hand back in the automatic order. Each table supplies the automatic
 * order ("base") and the slot positions; the rules for new cards are in logic/core/hand-order.ts.
 */
import { handOrder, type Card, type CardOrder } from '../../logic/index.js';
import { h, onTap } from '../stage.js';
import { audio } from '../audio.js';

/** How long the other cards take to slide apart while a card is dragged along the hand (ms). */
export const REORDER_SLIDE = 120;

export interface HandDrag {
  card: Card;
  /** The slot the card would land in if dropped now; null while it is held away from the hand row. */
  index: number | null;
}

export class HandArranger {
  private custom: Card[] | null = null;
  /** The Card order setting the custom order was made under; changing the setting re-sorts the hand. */
  private customFor: CardOrder = 'low-left';
  drag: HandDrag | null = null;
  /** False while cards are being dealt or the hand is laid out for scoring. */
  private on = false;
  /** Puts the hand back in the automatic order; shown only while the player's own order is in use. */
  readonly sortBtn = h('button', 'choice arrange-button sort-button', 'Sort');

  constructor(onSort: () => void) {
    this.sortBtn.hidden = true;
    this.sortBtn.title = 'Put your cards back in order';
    onTap(this.sortBtn, () => {
      if (!this.custom) return;
      this.reset();
      audio.play('card.select');
      onSort();
    });
  }

  get enabled(): boolean {
    return this.on;
  }

  set enabled(on: boolean) {
    this.on = on;
    if (!on) this.drag = null;
    this.updateButton();
  }

  /** True while the hand is in the player's own order. */
  get isCustom(): boolean {
    return this.custom !== null;
  }

  /** Forget the player's order (a new deal, or the Sort button). */
  reset(): void {
    this.custom = null;
    this.drag = null;
    this.updateButton();
  }

  /** The Card order setting may have changed: a new setting re-sorts the hand (spec 16 §1). */
  checkSetting(order: CardOrder): void {
    if (this.custom && order !== this.customFor) this.reset();
  }

  /**
   * The hand in display order: the player's own order if there is one (and `useCustom`), else
   * `base`, with a card being dragged shown at the slot it would land in.
   */
  order(base: readonly Card[], useCustom = true): Card[] {
    let o = useCustom && this.custom ? handOrder.arrangeHand(base, this.custom) : [...base];
    if (this.drag && this.drag.index !== null && o.includes(this.drag.card)) o = handOrder.moveCard(o, this.drag.card, this.drag.index);
    return o;
  }

  /** Start dragging a hand card to a new place. */
  start(card: Card): void {
    this.drag = { card, index: null };
  }

  /** Point the dragged card at a slot (or none); true if that changed, so the hand should re-sync. */
  hover(index: number | null): boolean {
    if (!this.drag || this.drag.index === index) return false;
    this.drag.index = index;
    return true;
  }

  /**
   * Drop the dragged card at its slot. If that changes the order, the result becomes the player's own
   * order (forgotten again if it matches `base` and `keepIfSorted` is false) and this returns true.
   */
  drop(base: readonly Card[], setting: CardOrder, opts: { useCustom?: boolean; keepIfSorted?: boolean } = {}): boolean {
    const useCustom = opts.useCustom ?? true;
    const d = this.drag;
    if (!d || d.index === null) {
      this.drag = null;
      return false;
    }
    const next = this.order(base, useCustom);
    this.drag = null;
    if (handOrder.sameOrder(next, this.order(base, useCustom))) return false;
    this.custom = !opts.keepIfSorted && handOrder.sameOrder(next, base) ? null : next;
    this.customFor = setting;
    this.updateButton();
    return true;
  }

  /** Abandon a drag: the card goes back where it was. */
  cancel(): void {
    this.drag = null;
  }

  private updateButton(): void {
    this.sortBtn.hidden = !(this.on && this.custom);
  }
}
