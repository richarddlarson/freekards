/**
 * Solitaire table layout (spec 20 §8.2): where every pile and card sits. Engine-neutral, pure
 * math, in logical units on the reference table (spec 11), element centers, as in hearts-table.ts.
 */
import { CARD_H, CARD_W, LAYOUT, type Placement, type Point, type Viewport } from './hearts-table.js';
import type { CardKey, Pile, SolitaireGame, SolitaireState } from '../solitaire/types.js';

export const SOLITAIRE_LAYOUT = {
  /** Every solitaire card is drawn at this scale (146 × 205). */
  cardScale: 0.8,
  /** Gap between columns, by game. */
  columnGap: { klondike: 34, freecell: 26, spider: 14, pyramid: 14, golf: 34 } as Record<SolitaireGame, number>,
  /** Gap between the top row (stock, foundations) and the first tableau card. */
  rowGap: 40,
  /** Column fans: face-down and face-up steps, and the smallest they shrink to on a long column. */
  downStep: 24,
  upStep: 52,
  minDownStep: 6,
  minUpStep: 20,
  /** Klondike, draw 3: the top three waste cards fan out to the right by this much. */
  wasteFan: 36,
  /** Spider: each deal left in the stock shows as a stack this far left of the last. */
  stockDealStep: 22,
  /** Spider: completed runs overlap by this much, starting over the second column. */
  runStep: 40,
  /** Pyramid: rows overlap, each row this far below the last. */
  pyramidRowStep: 92,
  /** Pyramid and Golf: the stock and pile row's distance below the cards above. */
  lowerRowGap: 44,
  /** Golf: the stock and pile sit this far left and right of the center. */
  golfPileOffset: 130,
  /** Pyramid: stock, waste, and removed pairs, as offsets from the center. */
  pyramidStockX: -260,
  pyramidWasteX: -80,
  pyramidDoneX: 300,
  /** The bar at the bottom (moves, time, Undo, Hint, Finish): height, and room kept above it. */
  barH: 76,
  barGap: 20,
};

export interface SolitaireLayout {
  width: number;
  height: number;
  cardW: number;
  cardH: number;
  center: Point;
  /** Where each pile's first (bottom) card sits. */
  anchors: Record<string, Point>;
  /** The bottom bar's center. */
  bar: Point;
  /** The commentator's portrait (bottom left). */
  commentator: Point;
  /** The lowest a card's center may go in a column. */
  columnBottom: number;
}

const S = SOLITAIRE_LAYOUT;

export function solitaireLayout(vp: Viewport, s: Pick<SolitaireState, 'game' | 'piles'>): SolitaireLayout {
  const { width, height } = vp;
  const cardW = CARD_W * S.cardScale;
  const cardH = CARD_H * S.cardScale;
  const cx = width / 2;
  const topY = LAYOUT.margin + cardH / 2 + 8;
  const tabY = topY + cardH + S.rowGap;
  const step = cardW + S.columnGap[s.game];
  const barY = height - LAYOUT.margin - S.barH / 2;
  const anchors: Record<string, Point> = {};
  const col = (n: number, i: number) => cx + (i - (n - 1) / 2) * step;
  const ids = (kind: Pile['kind']) => s.piles.filter((p) => p.kind === kind).map((p) => p.id);

  if (s.game === 'klondike') {
    anchors['stock'] = { x: col(7, 0), y: topY };
    anchors['waste'] = { x: col(7, 1), y: topY };
    ids('foundation').forEach((id, i) => (anchors[id] = { x: col(7, 3 + i), y: topY }));
    ids('tableau').forEach((id, i) => (anchors[id] = { x: col(7, i), y: tabY }));
  } else if (s.game === 'freecell') {
    ids('cell').forEach((id, i) => (anchors[id] = { x: col(8, i), y: topY }));
    ids('foundation').forEach((id, i) => (anchors[id] = { x: col(8, 4 + i), y: topY }));
    ids('tableau').forEach((id, i) => (anchors[id] = { x: col(8, i), y: tabY }));
  } else if (s.game === 'spider') {
    anchors['stock'] = { x: col(10, 9), y: topY };
    ids('foundation').forEach((id, i) => (anchors[id] = { x: col(10, 1) + i * S.runStep, y: topY }));
    ids('tableau').forEach((id, i) => (anchors[id] = { x: col(10, i), y: tabY }));
  } else if (s.game === 'pyramid') {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c <= r; c++) anchors[`p${(r * (r + 1)) / 2 + c}`] = { x: cx + (c - r / 2) * step, y: topY + r * S.pyramidRowStep };
    }
    const lowY = topY + 6 * S.pyramidRowStep + cardH + S.lowerRowGap;
    anchors['stock'] = { x: cx + S.pyramidStockX, y: lowY };
    anchors['waste'] = { x: cx + S.pyramidWasteX, y: lowY };
    anchors['f0'] = { x: cx + S.pyramidDoneX, y: lowY };
  } else {
    ids('tableau').forEach((id, i) => (anchors[id] = { x: col(7, i), y: topY }));
    const lowY = topY + 4 * S.upStep + cardH + S.lowerRowGap + 60;
    anchors['stock'] = { x: cx - S.golfPileOffset, y: lowY };
    anchors['waste'] = { x: cx + S.golfPileOffset, y: lowY };
  }
  return {
    width,
    height,
    cardW,
    cardH,
    center: { x: cx, y: height / 2 },
    anchors,
    bar: { x: cx, y: barY },
    commentator: { x: LAYOUT.margin + LAYOUT.portraitSize / 2, y: barY - S.barH / 2 - LAYOUT.portraitSize / 2 - 30 },
    columnBottom: barY - S.barH / 2 - S.barGap - cardH / 2,
  };
}

/** The steps for one column: the usual 24/52, shrunk evenly (to a minimum) if the column would reach the bar. */
export function columnSteps(L: SolitaireLayout, top: number, down: number, up: number): { down: number; up: number } {
  const span = down * S.downStep + Math.max(0, up - 1) * S.upStep;
  const room = L.columnBottom - top;
  if (span <= room || span === 0) return { down: S.downStep, up: S.upStep };
  const k = room / span;
  return { down: Math.max(S.minDownStep, S.downStep * k), up: Math.max(S.minUpStep, S.upStep * k) };
}

export interface CardSpot {
  p: Placement;
  up: boolean;
  z: number;
}

/** Where every card on the table goes in this state. */
export function cardSpots(L: SolitaireLayout, s: SolitaireState): Map<CardKey, CardSpot> {
  const out = new Map<CardKey, CardSpot>();
  const scale = S.cardScale;
  let z = 10;
  for (const p of s.piles) {
    const a = L.anchors[p.id];
    if (!a) continue;
    const n = p.cards.length;
    if (p.kind === 'tableau' && s.game !== 'golf') {
      const st = columnSteps(L, a.y, p.down, n - p.down);
      let y = a.y;
      p.cards.forEach((c, i) => {
        if (i > 0) y += i <= p.down ? st.down : st.up;
        out.set(c, { p: { x: a.x, y, rot: 0, scale }, up: i >= p.down, z: z++ });
      });
    } else if (p.kind === 'tableau') {
      p.cards.forEach((c, i) => out.set(c, { p: { x: a.x, y: a.y + i * S.upStep, rot: 0, scale }, up: true, z: z++ }));
    } else if (p.kind === 'stock') {
      p.cards.forEach((c, i) => {
        // Spider shows each deal still to come as its own stack; other stocks are one slightly raised stack.
        const x = s.game === 'spider' ? a.x - (Math.ceil(n / 10) - 1 - Math.floor(i / 10)) * S.stockDealStep : a.x - Math.floor(i / 6) * 0.6;
        out.set(c, { p: { x, y: a.y - (s.game === 'spider' ? 0 : Math.floor(i / 6)), rot: 0, scale }, up: false, z: z++ });
      });
    } else if (p.kind === 'waste' && s.game === 'klondike' && s.option === 3) {
      const fanned = Math.min(3, n);
      p.cards.forEach((c, i) => {
        const k = Math.max(0, i - (n - fanned));
        out.set(c, { p: { x: a.x + k * S.wasteFan, y: a.y, rot: 0, scale }, up: true, z: z++ });
      });
    } else {
      p.cards.forEach((c) => out.set(c, { p: { x: a.x, y: a.y, rot: 0, scale }, up: true, z: z++ }));
    }
    z += 2;
  }
  return out;
}

/** Where the next card would go on a pile (for drop targets and hint highlights): its top card, or its anchor. */
export function pileTop(L: SolitaireLayout, s: SolitaireState, spots: ReadonlyMap<CardKey, CardSpot>, pileId: string): Point | null {
  const p = s.piles.find((x) => x.id === pileId);
  const a = L.anchors[pileId];
  if (!p || !a) return null;
  const last = p.cards[p.cards.length - 1];
  return last ? spots.get(last)!.p : a;
}
