import { describe, expect, it } from 'vitest';
import { fitViewport, CARD_H, CARD_W, LAYOUT } from '../../../src/logic/layout/table.js';
import * as SL from '../../../src/logic/layout/solitaire-table.js';
import * as sol from '../../../src/logic/solitaire/index.js';

const VIEWS = [fitViewport(2880, 1920), fitViewport(1920, 1080), fitViewport(2560, 1600)];
/** The menu and rules buttons (spec 12 §2): two 72-unit circles, top left. */
const BUTTONS = { right: LAYOUT.margin + 72 + LAYOUT.rulesButtonGap + 72, bottom: LAYOUT.margin + 72 };

describe('solitaire table layout (spec 20 §8.2)', () => {
  it.each(sol.SOLITAIRE_VARIANTS)('%s: after the deal, every card is on the table, clear of the buttons and the bar', (v) => {
    for (const vp of VIEWS) {
      const s = sol.deal(v, 11);
      const L = SL.solitaireLayout(vp, s);
      const spots = SL.cardSpots(L, s);
      expect(spots.size).toBe(s.piles.reduce((n, p) => n + p.cards.length, 0));
      const w = (CARD_W * SL.SOLITAIRE_LAYOUT.cardScale) / 2;
      const h = (CARD_H * SL.SOLITAIRE_LAYOUT.cardScale) / 2;
      for (const { p } of spots.values()) {
        expect(p.x - w).toBeGreaterThanOrEqual(LAYOUT.margin);
        expect(p.x + w).toBeLessThanOrEqual(vp.width - LAYOUT.margin);
        expect(p.y - h).toBeGreaterThanOrEqual(LAYOUT.margin);
        expect(p.y + h).toBeLessThanOrEqual(L.bar.y - SL.SOLITAIRE_LAYOUT.barH / 2);
        // Nothing under the ☰ and ? buttons.
        expect(p.x - w >= BUTTONS.right || p.y - h >= BUTTONS.bottom).toBe(true);
      }
    }
  });

  it('a long column squeezes its steps to stay above the bar', () => {
    const vp = fitViewport(1920, 1080);
    const s = sol.deal('klondike-1', 1);
    const L = SL.solitaireLayout(vp, s);
    const st = SL.columnSteps(L, L.anchors['t0']!.y, 6, 13);
    expect(st.up).toBeLessThan(SL.SOLITAIRE_LAYOUT.upStep);
    expect(L.anchors['t0']!.y + 6 * st.down + 12 * st.up).toBeLessThanOrEqual(L.columnBottom + 0.001);
  });
});
