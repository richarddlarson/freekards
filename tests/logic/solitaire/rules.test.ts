import { describe, expect, it } from 'vitest';
import * as sol from '../../../src/logic/solitaire/index.js';
import type { SolitaireState, SolitaireVariant } from '../../../src/logic/solitaire/index.js';

const P = (s: SolitaireState, id: string) => sol.pile(s, id);
/** A state of the given variant with chosen piles (others emptied). */
function setup(variant: SolitaireVariant, piles: Record<string, { cards: string[]; down?: number }>): SolitaireState {
  const s = sol.deal(variant, 1);
  return { ...s, piles: s.piles.map((p) => ({ ...p, cards: piles[p.id]?.cards ?? [], down: piles[p.id]?.down ?? 0 })) };
}
const ok = (s: SolitaireState, m: sol.SolitaireMove) => {
  const r = sol.apply(s, m);
  if (!r.ok) throw new Error(r.error);
  return r;
};
const allCards = (s: SolitaireState) => s.piles.flatMap((p) => p.cards).sort();

describe('solitaire deals (spec 20)', () => {
  it.each(sol.SOLITAIRE_VARIANTS)('%s deals every card once, the same way for the same seed', (v) => {
    const a = sol.deal(v, 42);
    expect(sol.deal(v, 42)).toEqual(a);
    expect(sol.deal(v, 43)).not.toEqual(a);
    const cards = allCards(a);
    expect(new Set(cards).size).toBe(cards.length);
    expect(cards.length).toBe(v.startsWith('spider') ? 104 : 52);
  });

  it('Klondike: columns of 1 to 7 with only the top card face up, 24 in the stock', () => {
    const s = sol.deal('klondike-3', 5);
    sol.pilesOf(s, 'tableau').forEach((c, i) => {
      expect(c.cards).toHaveLength(i + 1);
      expect(c.down).toBe(i);
    });
    expect(P(s, 'stock').cards).toHaveLength(24);
  });

  it('FreeCell: 8 columns of 7, 7, 7, 7, 6, 6, 6, 6, all face up', () => {
    const s = sol.deal('freecell', 5);
    expect(sol.pilesOf(s, 'tableau').map((c) => c.cards.length)).toEqual([7, 7, 7, 7, 6, 6, 6, 6]);
    expect(sol.pilesOf(s, 'cell')).toHaveLength(4);
  });

  it('Spider: 6, 6, 6, 6, 5 … 5 with the top card up, 50 in the stock; suits by option', () => {
    const s = sol.deal('spider-2', 5);
    expect(sol.pilesOf(s, 'tableau').map((c) => c.cards.length)).toEqual([6, 6, 6, 6, 5, 5, 5, 5, 5, 5]);
    for (const c of sol.pilesOf(s, 'tableau')) expect(c.down).toBe(c.cards.length - 1);
    expect(P(s, 'stock').cards).toHaveLength(50);
    expect(new Set(allCards(s).map((k) => k[1]))).toEqual(new Set(['S', 'H']));
    expect(new Set(allCards(sol.deal('spider-1', 1)).map((k) => k[1]))).toEqual(new Set(['S']));
    expect(sol.spiderCards(4)).toHaveLength(104);
  });

  it('Pyramid: 28 face-up cards in 7 rows, 24 in the stock; Golf: 7 columns of 5, one on the pile, 16 in the stock', () => {
    const p = sol.deal('pyramid', 5);
    expect(sol.pilesOf(p, 'pyramid').every((x) => x.cards.length === 1)).toBe(true);
    expect(P(p, 'stock').cards).toHaveLength(24);
    expect(sol.pyramidRowCol(27)).toEqual({ row: 6, col: 6 });
    expect(sol.pyramidIndex(6, 0)).toBe(21);
    const g = sol.deal('golf', 5);
    expect(sol.pilesOf(g, 'tableau').map((c) => c.cards.length)).toEqual([5, 5, 5, 5, 5, 5, 5]);
    expect(P(g, 'waste').cards).toHaveLength(1);
    expect(P(g, 'stock').cards).toHaveLength(16);
  });
});

describe('Klondike (spec 20 §2)', () => {
  it('builds down in alternating colors, Kings only in an empty column, and turns over the card underneath', () => {
    const s = setup('klondike-1', {
      t0: { cards: ['9C', '8H'], down: 1 },
      t1: { cards: ['9D'] },
      t2: { cards: [] },
      t3: { cards: ['KS'] },
    });
    expect(sol.moveError(s, 't0', 1, 't1')).toMatch(/alternate/);
    expect(sol.moveError(s, 't1', 1, 't2')).toMatch(/King/);
    const r = ok(s, { kind: 'move', from: 't3', count: 1, to: 't2' });
    expect(P(r.state, 't2').cards).toEqual(['KS']);
    const s2 = setup('klondike-1', { t0: { cards: ['3S', '5H'], down: 1 }, t1: { cards: ['6C'] } });
    const r2 = ok(s2, { kind: 'move', from: 't0', count: 1, to: 't1' });
    expect(P(r2.state, 't0').down).toBe(0);
    expect(r2.events).toContainEqual({ type: 'flipped', pile: 't0', card: '3S' });
    expect(r2.state.moves).toBe(1);
  });

  it('foundations start with an Ace and go up in suit; a King completes the suit', () => {
    const s = setup('klondike-1', {
      waste: { cards: ['2H'] },
      t0: { cards: ['AH'] },
      f1: { cards: ['AS', '2S', '3S', '4S', '5S', '6S', '7S', '8S', '9S', 'TS', 'JS', 'QS'] },
      t1: { cards: ['KS'] },
    });
    expect(sol.moveError(s, 'waste', 1, 'f0')).toMatch(/Ace/);
    const a = ok(s, { kind: 'move', from: 't0', count: 1, to: 'f0' });
    expect(sol.moveError(a.state, 'waste', 1, 'f0')).toBeNull();
    const k = ok(a.state, { kind: 'move', from: 't1', count: 1, to: 'f1' });
    expect(k.events).toContainEqual({ type: 'milestone', pile: 'f1' });
    expect(sol.moveError(a.state, 'f0', 1, 'f2')).not.toBeNull(); // never foundation to foundation
  });

  it('draws 1 or 3 and turns the waste back over without limit', () => {
    const s = setup('klondike-3', { stock: { cards: ['2C', '3C', '4C', '5C'] } });
    const d = ok(s, { kind: 'stock' });
    expect(P(d.state, 'waste').cards).toEqual(['5C', '4C', '3C']);
    const d2 = ok(d.state, { kind: 'stock' });
    expect(P(d2.state, 'waste').cards).toEqual(['5C', '4C', '3C', '2C']);
    expect(sol.stockError(d2.state)).not.toBeNull();
    let t = d2.state;
    for (let i = 0; i < 5; i++) t = ok(ok(ok(t, { kind: 'redeal' }).state, { kind: 'stock' }).state, { kind: 'stock' }).state;
    expect(t.redeals).toBe(5);
    expect(P(ok(t, { kind: 'redeal' }).state, 'stock').cards).toEqual(['2C', '3C', '4C', '5C']);
  });

  it('can finish by itself once every card is face up and the stock is empty', () => {
    const s = setup('klondike-1', {
      t0: { cards: ['KH', 'QS'] },
      t1: { cards: ['QH', 'JS'] },
      f0: { cards: ['AH', '2H', '3H', '4H', '5H', '6H', '7H', '8H', '9H', 'TH', 'JH'] },
      f1: { cards: ['AS', '2S', '3S', '4S', '5S', '6S', '7S', '8S', '9S', 'TS'] },
    });
    expect(sol.canFinish(s)).toBe(true);
    let t = s;
    for (let m = sol.finishMove(t); m; m = sol.finishMove(t)) t = ok(t, m).state;
    expect(sol.progress(t)).toEqual({ done: 25, total: 52 });
  });
});

describe('FreeCell (spec 20 §3)', () => {
  it('moves as many cards as the free cells and empty columns allow', () => {
    const run = ['9H', '8S', '7H', '6S', '5H'];
    const s = setup('freecell', {
      t0: { cards: run },
      t1: { cards: ['TC'] },
      t2: { cards: ['2D'] },
      t3: { cards: ['3D'] },
      t4: { cards: ['4D'] },
      t5: { cards: ['5D'] },
      t6: { cards: ['6D'] },
      t7: { cards: ['7D'] },
      c0: { cards: ['KD'] },
    });
    expect(sol.freecellCapacity(s, false)).toBe(4); // 3 free cells + 1, no empty columns
    expect(sol.moveError(s, 't0', 5, 't1')).toMatch(/free cells/);
    expect(sol.moveError(s, 't0', 4, 't1')).toMatch(/sequence|lower/);
    const s2 = { ...s, piles: s.piles.map((p) => (p.id === 'c0' ? { ...p, cards: [] } : p)) };
    expect(sol.moveError(s2, 't0', 5, 't1')).toBeNull(); // 4 free cells + 1
    expect(sol.moveError(s, 'c0', 1, 'c1')).not.toBeNull(); // cell to cell does nothing
    expect(sol.moveError(s, 't0', 1, 'c1')).toBeNull();
  });
});

describe('Spider (spec 20 §4)', () => {
  it('moves same-suit runs onto any suit one higher, and takes away a full King-to-Ace run', () => {
    const run = ['KS:0', 'QS:0', 'JS:0', 'TS:0', '9S:0', '8S:0', '7S:0', '6S:0', '5S:0', '4S:0', '3S:0', '2S:0'];
    const s = setup('spider-1', { t0: { cards: ['5H:0', ...run], down: 1 }, t1: { cards: ['AS:1'] }, t2: { cards: ['3H:0', '2S:2'] } });
    expect(sol.moveError(s, 't2', 2, 't0')).toMatch(/sequence/);
    const r = ok(s, { kind: 'move', from: 't1', count: 1, to: 't0' });
    expect(P(r.state, 't0').cards).toEqual(['5H:0']);
    expect(P(r.state, 't0').down).toBe(0);
    expect(P(r.state, 'f0').cards).toHaveLength(13);
    expect(r.events.map((e) => e.type)).toEqual(['moved', 'run_completed', 'milestone', 'flipped']);
  });

  it('deals a row only when no column is empty', () => {
    const s = sol.deal('spider-4', 3);
    const r = ok(s, { kind: 'stock' });
    expect(P(r.state, 'stock').cards).toHaveLength(40);
    expect(sol.pilesOf(r.state, 'tableau').map((c) => c.cards.length)).toEqual([7, 7, 7, 7, 6, 6, 6, 6, 6, 6]);
    const empty = { ...s, piles: s.piles.map((p) => (p.id === 't9' ? { ...p, cards: [], down: 0 } : p)) };
    expect(sol.stockError(empty)).toMatch(/fill every column/);
  });
});

describe('Pyramid (spec 20 §5)', () => {
  it('removes uncovered pairs adding up to 13, and Kings alone', () => {
    const cards: Record<string, { cards: string[] }> = {};
    for (let i = 0; i < 28; i++) cards[`p${i}`] = { cards: [] };
    cards['p15'] = { cards: ['QH'] }; // row 5
    cards['p21'] = { cards: ['AS'] }; // row 6, under p15 (left)
    cards['p27'] = { cards: ['KD'] };
    cards['waste'] = { cards: ['2C'] };
    cards['p26'] = { cards: ['JC'] };
    const s = setup('pyramid', cards);
    expect(sol.pyramidAvailable(s, 'p15')).toBe(false); // p21 still covers it
    expect(sol.pairError(s, 'p15', 'p21')).toMatch(/covered/);
    expect(sol.pairError(s, 'p26', 'waste')).toBeNull(); // J + 2 = 13
    expect(sol.pairError(s, 'p21', 'waste')).toMatch(/13/);
    const k = ok(s, { kind: 'pair', a: 'p27', b: null });
    expect(P(k.state, 'f0').cards).toEqual(['KD']);
    const r = ok(k.state, { kind: 'pair', a: 'p26', b: 'waste' });
    expect(P(r.state, 'f0').cards).toEqual(['KD', 'JC', '2C']);
  });

  it('allows two redeals (three passes through the stock)', () => {
    let s = setup('pyramid', { p0: { cards: ['5S'] }, stock: { cards: ['2C'] } });
    for (let i = 0; i < sol.PYRAMID_REDEALS; i++) s = ok(ok(s, { kind: 'stock' }).state, { kind: 'redeal' }).state;
    s = ok(s, { kind: 'stock' }).state;
    expect(sol.redealError(s)).toMatch(/no more passes/);
    expect(sol.isStuck(s)).toBe(true);
  });
});

describe('Golf (spec 20 §6)', () => {
  it('plays a column card one rank up or down onto the pile, with no wrap from King to Ace', () => {
    const s = setup('golf', { waste: { cards: ['KS'] }, t0: { cards: ['AH'] }, t1: { cards: ['QD'] }, stock: { cards: ['5C'] } });
    expect(sol.moveError(s, 't0', 1, 'waste')).toMatch(/higher or lower/);
    const r = ok(s, { kind: 'move', from: 't1', count: 1, to: 'waste' });
    expect(r.events).toContainEqual({ type: 'milestone', pile: 't1' });
    const d = ok(r.state, { kind: 'stock' });
    expect(P(d.state, 'waste').cards).toEqual(['KS', 'QD', '5C']);
    expect(sol.isStuck(d.state)).toBe(true);
  });
});

describe('hints, taps, and payouts (spec 20 §7, §9)', () => {
  it('prefers a foundation, then uncovering a card; a tap sends a card to its best place', () => {
    const s = setup('klondike-1', {
      t0: { cards: ['AH'] },
      t1: { cards: ['4C', '9S'], down: 1 },
      t2: { cards: ['TH'] },
      stock: { cards: ['2D'] },
    });
    expect(sol.hint(s)).toEqual({ kind: 'move', from: 't0', count: 1, to: 'f0' });
    const after = ok(s, sol.hint(s)!).state;
    expect(sol.hint(after)).toEqual({ kind: 'move', from: 't1', count: 1, to: 't2' });
    expect(sol.tapMove(s, 't0', 0)).toEqual({ kind: 'move', from: 't0', count: 1, to: 'f0' });
    expect(sol.tapMove(s, 't1', 0)).toBeNull(); // face down
  });

  it('pays the win, or a quarter of it in proportion to the cards cleared', () => {
    expect(sol.solitairePayout('klondike-3', true, 52, 52).coins).toBe(sol.SOLITAIRE_WIN_COINS['klondike-3']);
    expect(sol.solitairePayout('klondike-1', false, 26, 52).coins).toBe(Math.round(sol.SOLITAIRE_WIN_COINS['klondike-1'] * 0.25 * 0.5));
    expect(sol.solitairePayout('golf', false, 0, 35).coins).toBe(0);
  });

  it.each(sol.SOLITAIRE_VARIANTS)('%s: the automatic player only makes legal moves and keeps every card', (v) => {
    for (let seed = 1; seed <= 15; seed++) {
      const start = sol.deal(v, seed);
      const r = sol.autoplay(start);
      expect(allCards(r.state)).toEqual(allCards(start));
      expect(r.state.won || r.stuck || r.actions >= 3000).toBe(true);
      if (r.state.won) expect(sol.progress(r.state).done).toBe(sol.progress(r.state).total);
    }
  });
});
