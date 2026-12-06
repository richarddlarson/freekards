import { describe, expect, it } from 'vitest';
import { kings, type Card } from '../../../src/logic/index.js';

const { applyKingsAction: act, createKingsGame } = kings;

function dealt(o: Partial<kings.KingsOptions> = {}): kings.KingsState {
  return act(createKingsGame({ seed: 7, players: 4, ...o }), { type: 'deal' }).state;
}

/** A dealt game with a chosen layout: player 0 to play, holding `hand`. */
function table(piles: Card[][], hand: Card[], o: Partial<kings.KingsOptions> & { stock?: Card[] } = {}): kings.KingsState {
  const s = dealt(o);
  const padded = [...piles, ...Array.from({ length: 8 - piles.length }, () => [] as Card[])];
  return {
    ...s,
    turn: 0,
    piles: padded,
    hands: ([hand, ['2C'], ['3C'], ['4C']] as Card[][]).slice(0, s.players),
    stock: o.stock ?? s.stock,
  };
}

const rejects = (s: kings.KingsState, a: kings.KingsAction) => expect(() => act(s, a)).toThrow(kings.KingsRuleError);

describe('Kings Corners: the deal', () => {
  it('deals 7 cards each and 4 foundations, and the player plays first', () => {
    for (const players of [2, 3, 4]) {
      const s = dealt({ players });
      expect(s.hands.map((h) => h.length)).toEqual(Array(players).fill(kings.KINGS_HAND_SIZE));
      expect(s.piles.map((p) => p.length)).toEqual([1, 1, 1, 1, 0, 0, 0, 0]);
      expect(s.stock).toHaveLength(52 - 7 * players - 4);
      expect(s.dealer).toBe(players - 1);
      expect(s.turn).toBe(0);
    }
  });

  it('passes the deal to the left each hand', () => {
    let s = dealt({ players: 3 });
    s = { ...s, phase: 'hand_over', lastHand: null };
    s = act(s, { type: 'continue' }).state;
    s = act(s, { type: 'deal' }).state;
    expect(s.dealer).toBe(0);
    expect(s.turn).toBe(1);
  });

  it('rejects other player counts', () => {
    expect(() => createKingsGame({ seed: 1, players: 1 })).toThrow();
    expect(() => createKingsGame({ seed: 1, players: 5 })).toThrow();
  });
});

describe('Kings Corners: playing cards', () => {
  it('builds down in alternating colors, with nothing on an Ace', () => {
    const s = table([['8S'], ['AH'], ['9D']], ['7H', '7C', '2S', '8C', 'QD']);
    expect(act(s, { type: 'play', player: 0, card: '7H', pile: 0 }).state.piles[0]).toEqual(['8S', '7H']);
    rejects(s, { type: 'play', player: 0, card: '7C', pile: 0 }); // same color
    rejects(s, { type: 'play', player: 0, card: '2S', pile: 1 }); // nothing on an ace
    expect(act(s, { type: 'play', player: 0, card: '8C', pile: 2 }).events[0]).toMatchObject({ type: 'played', kind: 'build', left: 4 });
  });

  it('starts a corner only with a King, and fills an empty foundation with any card', () => {
    const s = table([['8S'], ['AH'], ['9D'], []], ['KH', 'QD', '5C']);
    rejects(s, { type: 'play', player: 0, card: 'QD', pile: 4 });
    expect(act(s, { type: 'play', player: 0, card: 'KH', pile: 5 }).events[0]).toMatchObject({ kind: 'corner' });
    expect(act(s, { type: 'play', player: 0, card: '5C', pile: 3 }).events[0]).toMatchObject({ kind: 'space' });
    const corner = act(s, { type: 'play', player: 0, card: 'KH', pile: 5 }).state;
    rejects(corner, { type: 'play', player: 0, card: 'QD', pile: 5 }); // red on red
  });

  it('only on your turn, and only your own cards', () => {
    const s = table([['8S']], ['7H']);
    rejects(s, { type: 'play', player: 1, card: '2C', pile: 0 });
    rejects(s, { type: 'play', player: 0, card: '7D', pile: 0 });
  });
});

describe('Kings Corners: moving piles', () => {
  it('moves a whole pile when its bottom card fits on the other top card, leaving a space', () => {
    const s = table([['7S', '6H', '5S'], ['4H', '3C'], ['QD']], ['2D']);
    const r = act(s, { type: 'move', player: 0, from: 1, to: 0 });
    expect(r.state.piles[0]).toEqual(['7S', '6H', '5S', '4H', '3C']);
    expect(r.state.piles[1]).toEqual([]);
    rejects(s, { type: 'move', player: 0, from: 0, to: 1 }); // the 7 doesn't go on the 3
    rejects(s, { type: 'move', player: 0, from: 2, to: 3 }); // a pile never moves into an empty foundation space
  });

  it('moves a foundation with a King at the bottom into an empty corner, and corner piles never move', () => {
    const s = table([['KS', 'QH'], ['JC'], [], [], ['KD']], ['2D']);
    expect(kings.canMove(s, 0, 6)).toBe(true);
    expect(act(s, { type: 'move', player: 0, from: 0, to: 6 }).state.piles[6]).toEqual(['KS', 'QH']);
    expect(kings.canMove(s, 4, 6)).toBe(false);
    expect(kings.canMove(s, 4, 1)).toBe(false);
  });
});

describe('Kings Corners: ending a turn', () => {
  it('end-of-turn timing: drawing ends the turn; End turn only once the stock is empty', () => {
    const s = table([['8S']], ['7H', '2D'], { stock: ['3S', '4S'] });
    rejects(s, { type: 'end_turn', player: 0 });
    const r = act(s, { type: 'draw', player: 0 });
    expect(r.state.hands[0]).toContain('4S');
    expect(r.state.turn).toBe(1);
    const empty = { ...s, stock: [] };
    rejects(empty, { type: 'draw', player: 0 });
    expect(act(empty, { type: 'end_turn', player: 0 }).state.turn).toBe(1);
  });

  it('end-of-turn timing, draw optional (the default, D-138): after playing a card, end the turn without drawing', () => {
    const s = table([['8S']], ['7H', '2D'], { stock: ['3S', '4S'] });
    expect(kings.mayEndWithoutDrawing(s)).toBe(false);
    rejects(s, { type: 'end_turn', player: 0 }); // nothing played yet: draw to end the turn
    const played = act(s, { type: 'play', player: 0, card: '7H', pile: 0 }).state;
    expect(kings.mayEndWithoutDrawing(played)).toBe(true);
    const r = act(played, { type: 'end_turn', player: 0 });
    expect(r.state.turn).toBe(1);
    expect(r.state.stock).toEqual(['3S', '4S']);
    expect(r.state.hands[0]).toEqual(['2D']);
    expect(r.events).toContainEqual(expect.objectContaining({ type: 'turn_ended', player: 0, played: 1 }));
    // Drawing is still allowed, and still ends the turn.
    const drew = act(played, { type: 'draw', player: 0 }).state;
    expect(drew.hands[0]).toEqual(['2D', '4S']);
    expect(drew.turn).toBe(1);
    // A pile move isn't a card from the hand.
    const moved = table([['8S'], ['7H']], ['2D'], { stock: ['3S'] });
    rejects(act(moved, { type: 'move', player: 0, from: 1, to: 0 }).state, { type: 'end_turn', player: 0 });
  });

  it('end-of-turn timing, Draw after playing: Required: the draw is the only way to end the turn', () => {
    const s = table([['8S']], ['7H', '2D'], { mustDraw: true, stock: ['3S', '4S'] });
    const played = act(s, { type: 'play', player: 0, card: '7H', pile: 0 }).state;
    expect(kings.mayEndWithoutDrawing(played)).toBe(false);
    rejects(played, { type: 'end_turn', player: 0 });
    expect(act(played, { type: 'draw', player: 0 }).state.turn).toBe(1);
  });

  it('the optional draw still obeys Must be played', () => {
    const s = table([['8S'], ['AH'], ['AD'], ['AC']], ['7H', '6S', '2D'], { mustPlay: true, stock: ['3S'] });
    const one = act(s, { type: 'play', player: 0, card: '7H', pile: 0 }).state;
    expect(kings.mayEndWithoutDrawing(one)).toBe(true);
    rejects(one, { type: 'end_turn', player: 0 }); // the 6♠ fits on the 7♥
    const two = act(one, { type: 'play', player: 0, card: '6S', pile: 0 }).state;
    expect(act(two, { type: 'end_turn', player: 0 }).state.turn).toBe(1);
  });

  it('start-of-turn timing: draw first, then play, then End turn', () => {
    const s = table([['8S']], ['7H', '2D'], { draw: 'start', stock: ['3S', '4S'] });
    expect(kings.mustDrawFirst(s)).toBe(true);
    expect(kings.mayEndWithoutDrawing(s)).toBe(false);
    rejects(s, { type: 'play', player: 0, card: '7H', pile: 0 });
    rejects(s, { type: 'end_turn', player: 0 });
    const drawn = act(s, { type: 'draw', player: 0 }).state;
    expect(drawn.turn).toBe(0);
    rejects(drawn, { type: 'draw', player: 0 });
    expect(act(drawn, { type: 'end_turn', player: 0 }).state.turn).toBe(1);
  });

  it('Playable cards: Must be played blocks finishing while a card can go somewhere', () => {
    // Aces on the other foundations: nothing else fits anywhere.
    const s = table([['8S'], ['AH'], ['AD'], ['AC']], ['7H', '2D'], { mustPlay: true, stock: ['3S'] });
    rejects(s, { type: 'draw', player: 0 });
    const played = act(s, { type: 'play', player: 0, card: '7H', pile: 0 }).state;
    expect(act(played, { type: 'draw', player: 0 }).state.turn).toBe(1);
    // An empty foundation space takes any card, so it must be filled.
    const space = table([['8S'], []], ['2D'], { mustPlay: true, stock: ['3S'] });
    expect(kings.cannotFinishReason(space, 0)).not.toBeNull();
    const optional = table([['8S']], ['7H', '2D'], { stock: ['3S'] });
    expect(act(optional, { type: 'draw', player: 0 }).state.turn).toBe(1);
  });
});

describe('Kings Corners: ending a hand and the game', () => {
  it('going out ends the hand at once; 10 per King and 1 per other card left', () => {
    const s = table([['8S']], ['7H'], { players: 3 });
    const hands = [['7H'], ['KC', '5D'], ['2C', '3C', '4C']] as Card[][];
    const r = act({ ...s, hands }, { type: 'play', player: 0, card: '7H', pile: 0 });
    expect(r.events.map((e) => e.type)).toEqual(['played', 'went_out', 'hand_scored']);
    expect(r.state.lastHand).toMatchObject({ endedBy: 'out', outPlayer: 0, points: [0, 11, 3] });
    expect(r.state.scores).toEqual([0, 11, 3]);
    expect(r.state.handsWon).toEqual([1, 0, 0]);
  });

  it('a hand is blocked when the stock is empty and everyone passes in turn', () => {
    let s = table([['AS'], ['AH'], ['AD'], ['AC'], ['KS'], ['KH'], ['KD'], ['KC']], ['5D'], { players: 2, stock: [] });
    s = { ...s, hands: [['5D'], ['6C', 'QS']] };
    s = act(s, { type: 'end_turn', player: 0 }).state;
    expect(s.phase).toBe('play');
    const r = act(s, { type: 'end_turn', player: 1 });
    expect(r.events.map((e) => e.type)).toEqual(['turn_ended', 'hand_blocked', 'hand_scored']);
    expect(r.state.lastHand).toMatchObject({ endedBy: 'blocked', outPlayer: null, points: [1, 2] });
  });

  it('ends after the hand in which someone reaches the target; lowest score wins, ties share', () => {
    const over = (scores: number[], targetScore: number | null, handNumber = 3) =>
      act({ ...dealt({ players: 3, targetScore }), phase: 'hand_over', scores, handNumber }, { type: 'continue' }).state;
    expect(over([10, 24, 20], 25).phase).toBe('deal');
    expect(over([10, 26, 20], 25).result).toEqual({ winners: [0], places: [1, 3, 2] });
    expect(over([12, 12, 50], 50).result).toEqual({ winners: [0, 1], places: [1, 1, 3] });
    expect(over([3, 0, 5], null, 1).result!.winners).toEqual([1]);
  });
});
