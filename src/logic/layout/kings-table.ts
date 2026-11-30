/**
 * Kings Corners table layout (spec 21 §6.2). Engine-neutral, pure math. Logical units on the
 * reference table (spec 11), element centers, as in hearts-table.ts.
 */
import type { PileIndex } from '../kings/types.js';
import { CARD_H, CARD_W, LAYOUT, type Placement, type Point, type Viewport } from './hearts-table.js';

export const KINGS_LAYOUT = {
  /** The stock (the middle of the cross) sits at this fraction of the height. */
  centerRow: 0.425,
  pileScale: 0.58,
  /** Pile centers: columns this far left and right of the stock, rows this far above and below it. */
  colGap: 400,
  rowGap: 215,
  /** Each pile fans out to the right, centered on its place; cards this far apart, squeezed to fit `fanSpan`. */
  fanSpacing: 28,
  fanSpan: 380,
  /** The stock rises 1 unit every 4 cards. */
  stockRise: 4,
  /** A dropped card plays on a pile if its center is within this distance of the pile's place. */
  dropRadius: 170,
  /** The action bar sits this far above the top of a lifted card. */
  actionAbove: 52,
  /** Toasts sit this far below the stock, in the gap above the south pile. */
  toastBelow: 108,
};

/** Where the computer players sit, by number of players (index = player; 0 is the human at South). */
export const KINGS_SEATS: Readonly<Record<2 | 3 | 4, readonly (1 | 2 | 3)[]>> = {
  2: [2], // North
  3: [1, 3], // West, East
  4: [1, 2, 3], // West, North, East
};

/** The table seat (spec 10 §2: 1 West, 2 North, 3 East) of computer player `p`. */
export function tableSeat(players: number, p: number): 1 | 2 | 3 {
  return KINGS_SEATS[players as 2 | 3 | 4][p - 1]!;
}

export interface KingsLayout {
  width: number;
  height: number;
  center: Point;
  stock: Point;
  /** Each pile's place (the center of its fan), by pile index. */
  piles: Point[];
  actionBar: Point;
  you: Point;
}

/** Column and row of each pile: N, E, S, W, then the corners NE, SE, SW, NW. */
const GRID: readonly [number, number][] = [
  [0, -1], [1, 0], [0, 1], [-1, 0],
  [1, -1], [1, 1], [-1, 1], [-1, -1],
];

export function kingsLayout(vp: Viewport): KingsLayout {
  const { width, height } = vp;
  const K = KINGS_LAYOUT;
  const cx = width / 2;
  const cy = height * K.centerRow;
  const handY = height - LAYOUT.margin - CARD_H / 2;
  return {
    width,
    height,
    center: { x: cx, y: cy },
    stock: { x: cx, y: cy },
    piles: GRID.map(([c, r]) => ({ x: cx + c * K.colGap, y: cy + r * K.rowGap })),
    actionBar: { x: cx, y: handY - CARD_H / 2 - LAYOUT.selectedLift - K.actionAbove },
    you: { x: LAYOUT.margin + 80, y: handY },
  };
}

/** Card `i` (0 = bottom) of a pile of `count` cards. */
export function pilePlacement(L: KingsLayout, pile: PileIndex, i: number, count: number): Placement {
  const K = KINGS_LAYOUT;
  const w = CARD_W * K.pileScale;
  const sp = count <= 1 ? 0 : Math.min(K.fanSpacing, (K.fanSpan - w) / (count - 1));
  const at = L.piles[pile]!;
  return { x: at.x + (i - (count - 1) / 2) * sp, y: at.y, rot: 0, scale: K.pileScale };
}

/** Card `i` of the stock (0 = bottom). */
export function stockPlacement(L: KingsLayout, i: number): Placement {
  const lift = Math.floor(i / KINGS_LAYOUT.stockRise);
  return { x: L.stock.x - lift * 0.6, y: L.stock.y - lift, rot: 0, scale: KINGS_LAYOUT.pileScale };
}

/** The pile whose place is nearest `p`, if within the drop radius. */
export function pileAt(L: KingsLayout, p: Point): PileIndex | null {
  let best: PileIndex | null = null;
  let dist = KINGS_LAYOUT.dropRadius;
  L.piles.forEach((q, i) => {
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < dist) {
      dist = d;
      best = i as PileIndex;
    }
  });
  return best;
}
