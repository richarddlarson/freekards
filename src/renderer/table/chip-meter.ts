/**
 * The player's chip meter at a casino table (spec 19 §4.2, D-098): her chips in large type, the
 * KardCoins she has away from the table, a warning when she runs low, and each change floating up.
 * Shared by the poker and blackjack tables.
 */
import { h } from '../stage.js';

export interface ChipMeterOptions {
  /** The player's KardCoins away from the table. */
  balance(): number;
  /** Whether this many chips is running low. */
  isLow(chips: number): boolean;
  /** Game time to real time (Game speed and demo speed). */
  ms(t: number): number;
}

export class ChipMeter {
  readonly el = h('div', 'chip-meter');
  private readonly label = h('div', 'meter-label', 'Your chips');
  private readonly amount = h('span', 'meter-amount', '0');
  private readonly bank = h('div', 'meter-bank');
  private shown: number | null = null;
  /** While true (the player is building a bet), no warning and no floating change. */
  quiet = false;

  constructor(private readonly opts: ChipMeterOptions) {
    const row = h('div', 'meter-row');
    row.append(h('span', 'coin-icon large', 'K'), this.amount);
    this.el.append(this.label, row, this.bank);
    this.el.hidden = true;
  }

  /** Show `chips`; the first call reveals the meter. */
  update(chips: number): void {
    this.el.hidden = false;
    const prev = this.shown;
    this.shown = chips;
    this.amount.textContent = chips.toLocaleString('en-US');
    const warn = !this.quiet && this.opts.isLow(chips);
    this.el.classList.toggle('low', warn);
    this.label.textContent = chips === 0 && !this.quiet ? 'Out of chips' : warn ? 'Running low!' : 'Your chips';
    this.bank.textContent = `${this.opts.balance().toLocaleString('en-US')} more KardCoins away from the table`;
    if (prev === null || prev === chips || this.quiet) return;
    const d = chips - prev;
    const float = h('div', `meter-delta ${d > 0 ? 'plus' : 'minus'}`, `${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString('en-US')}`);
    this.el.append(float);
    float
      .animate(
        [
          { transform: 'translate(-50%, 0)', opacity: 0 },
          { transform: 'translate(-50%, -24px)', opacity: 1, offset: 0.2 },
          { transform: 'translate(-50%, -70px)', opacity: 0 },
        ],
        { duration: this.opts.ms(1400), easing: 'ease-out', fill: 'forwards' },
      )
      .finished.then(
        () => float.remove(),
        () => float.remove(),
      );
  }
}
