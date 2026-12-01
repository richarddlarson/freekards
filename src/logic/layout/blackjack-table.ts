/**
 * Blackjack table layout (spec 23 §4.2): the dealer, shoe, and discard tray along the top, the felt's
 * printing, and five betting spots on a curve, the player's in the middle. Engine-neutral, pure math.
 * Logical units on the reference table (spec 11), element centers. The spots are measured from the
 * bottom of the window, so a taller window adds felt in the middle.
 */
import { CARD_H, CARD_W, REF_H, tableLayout as baseLayout, type Placement, type Point, type TableLayout, type Viewport } from './hearts-table.js';

/** Spots by position: 0 the player (middle), 1 near right, 2 near left, 3 far right, 4 far left. */
export const SPOT_COUNT = 5;

export const BLACKJACK_LAYOUT = {
  /** The dealer's cards: center height, scale, and spacing. */
  dealerY: 215,
  dealerScale: 0.8,
  dealerSpacing: 86,
  /** The dealer's total sits this far below the dealer's cards. */
  dealerBadgeBelow: 132,
  /** The "Dealer" plate sits this far above the dealer's cards. */
  dealerPlateAbove: 140,
  /** The shoe (right) and discard tray (left) sit this far from the center, at this height. */
  shoeSide: 430,
  shoeY: 200,
  /** The felt's printing: the main line's arc passes this low at its middle. */
  feltY: 470,
  /** Betting spots: offset from the center and height above the window's bottom (D-121). */
  spots: [
    { dx: 0, up: 400 },
    { dx: 480, up: 460 },
    { dx: -480, up: 460 },
    { dx: 820, up: 640 },
    { dx: -820, up: 640 },
  ],
  spotRadius: 72,
  /** Card scale: the player's hands and the regulars'. */
  playerScale: 0.8,
  regularScale: 0.62,
  /** A hand's first card sits this far above its spot (at the player's scale; scaled for regulars). */
  handAbove: 168,
  /** Each further card in a hand moves this far up and outward (right in the middle and on the right, left on the left; at the player's scale). */
  cardStepX: 32,
  cardStepY: -30,
  /** Regulars' hands fan sideways this much less (so a long hand at a far seat stays on the table). */
  regularFanX: 0.6,
  /** Split hands sit side by side, this far apart (at the player's scale), and shrink by this much from three hands. Far seats add their hands toward the middle. */
  splitSpacing: 225,
  crowdedScale: 0.85,
  /** A hand's total (or result) sits beside its first card, on the side away from the fan, its near edge this far from the card. */
  badgeGap: 14,
  /** Regulars' portraits sit this far below their spot. */
  portraitBelow: 188,
  /** Regulars' chip stacks: beside the portrait (outward for near spots, inward for far ones), and lower. */
  stackSide: 165,
  stackDown: 62,
  /** The player's chips sit right of her spot and lower; her chip meter in the bottom-left corner, clear of the seats. */
  youStackRight: 270,
  youStackDown: 130,
  meterX: 240,
  meterUp: 92,
  /** Chips at the blackjack table are drawn smaller than at poker. */
  chipScale: 0.7,
  /** The player's prompt and buttons: the button row's height above the window's bottom, and the prompt above it. */
  buttonsUp: 76,
  promptAbove: 84,
};

export interface BlackjackLayout {
  base: TableLayout;
  center: Point;
  dealer: Point;
  dealerBadge: Point;
  dealerPlate: Point;
  shoe: Point;
  discard: Point;
  /** Where the house's chips come from and go (the dealer's chip tray). */
  rack: Point;
  felt: Point;
  /** Betting spot centers, by position. */
  spots: Point[];
  /** Regulars' portraits, by position (index 0 unused: the player's "You" plate). */
  portraits: Point[];
  /** Chip stacks, by position. */
  stacks: Point[];
  meter: Point;
  you: Point;
  prompt: Point;
  buttons: Point;
}

export function blackjackLayout(vp: Viewport): BlackjackLayout {
  const B = BLACKJACK_LAYOUT;
  const base = baseLayout(vp);
  const { width, height } = base;
  const cx = width / 2;
  // Extra height (a window taller than 3:2) goes between the dealer and the spots.
  const extra = Math.max(0, height - REF_H);
  const spots = B.spots.map((s) => ({ x: cx + s.dx, y: height - s.up }));
  const portraits = spots.map((p) => ({ x: p.x, y: p.y + B.portraitBelow }));
  const stacks = spots.map((p, i) => {
    if (i === 0) return { x: p.x + B.youStackRight, y: p.y + B.youStackDown };
    const outward = Math.sign(p.x - cx);
    const dir = i <= 2 ? outward : -outward;
    return { x: p.x + dir * B.stackSide, y: portraits[i]!.y + B.stackDown };
  });
  const dealer = { x: cx, y: B.dealerY };
  return {
    base,
    center: { x: cx, y: base.center.y + extra / 4 },
    dealer,
    dealerBadge: { x: cx, y: dealer.y + B.dealerBadgeBelow },
    dealerPlate: { x: cx, y: dealer.y - B.dealerPlateAbove },
    shoe: { x: cx + B.shoeSide, y: B.shoeY },
    discard: { x: cx - B.shoeSide, y: B.shoeY },
    rack: { x: cx, y: dealer.y - 60 },
    felt: { x: cx, y: B.feltY + extra / 3 },
    spots,
    portraits,
    stacks,
    meter: { x: B.meterX, y: height - B.meterUp },
    you: { x: spots[0]!.x, y: spots[0]!.y + B.spotRadius + 30 },
    prompt: { x: cx, y: height - B.buttonsUp - B.promptAbove },
    buttons: { x: cx, y: height - B.buttonsUp },
  };
}

/** The card scale at a position, for a seat holding `hands` hands. */
export function handScale(position: number, hands: number): number {
  const B = BLACKJACK_LAYOUT;
  const s = position === 0 ? B.playerScale : B.regularScale;
  return hands >= 3 ? s * B.crowdedScale : s;
}

/** Where hand `hand` of `hands` sits at a position: its first card's center (its bet goes in the spot below it). */
export function handAnchor(l: BlackjackLayout, position: number, hand: number, hands: number): Point {
  const B = BLACKJACK_LAYOUT;
  const scale = handScale(position, hands);
  const k = scale / B.playerScale;
  const spot = l.spots[position]!;
  const step = B.splitSpacing * k;
  const x = position >= 3 ? spot.x - fanDirection(l, position) * hand * step : spot.x + (hand - (hands - 1) / 2) * step;
  return { x, y: spot.y - B.handAbove * k };
}

/** Where a split hand's bet sits (one hand: the spot itself). */
export function handBetSpot(l: BlackjackLayout, position: number, hand: number, hands: number): Point {
  const a = handAnchor(l, position, hand, hands);
  return { x: a.x, y: l.spots[position]!.y };
}

/** Which way a position's hands fan: −1 (to the left) for the spots on the left, else 1. */
export function fanDirection(l: BlackjackLayout, position: number): 1 | -1 {
  return l.spots[position]!.x < l.center.x - 1 ? -1 : 1;
}

/** Card `i` of a hand. */
export function handCardPlacement(l: BlackjackLayout, position: number, hand: number, hands: number, i: number): Placement {
  const B = BLACKJACK_LAYOUT;
  const scale = handScale(position, hands);
  const k = scale / B.playerScale;
  const a = handAnchor(l, position, hand, hands);
  const fanX = position === 0 ? 1 : B.regularFanX;
  return { x: a.x + fanDirection(l, position) * i * B.cardStepX * k * fanX, y: a.y + i * B.cardStepY * k, rot: 0, scale };
}

/**
 * A hand's total or result, beside its first card on the side away from the fan: the point is the
 * badge's edge nearest the card (its right edge when `badgeSide` is 'left').
 */
export function badgeSide(l: BlackjackLayout, position: number): 'left' | 'right' {
  return fanDirection(l, position) === 1 ? 'left' : 'right';
}

export function handBadgeSpot(l: BlackjackLayout, position: number, hand: number, hands: number): Point {
  const scale = handScale(position, hands);
  const a = handAnchor(l, position, hand, hands);
  return { x: a.x - fanDirection(l, position) * ((CARD_W * scale) / 2 + BLACKJACK_LAYOUT.badgeGap), y: a.y + (CARD_H * scale) / 4 };
}

/** The dealer's card `i` of `count`, side by side and centered. */
export function dealerCardPlacement(l: BlackjackLayout, i: number, count: number): Placement {
  const B = BLACKJACK_LAYOUT;
  return { x: l.dealer.x + (i - (count - 1) / 2) * B.dealerSpacing, y: l.dealer.y, rot: 0, scale: B.dealerScale };
}
