// @vitest-environment happy-dom
/**
 * The player's own hand order (D-142, spec 16 §2.1): dragging a card to a new slot, the Sort button,
 * and the Card order setting re-sorting the hand.
 */
import { describe, expect, it, vi } from 'vitest';
import type { Card } from '../../src/logic/index.js';

vi.mock('../../src/renderer/audio.js', () => ({ audio: { play: () => undefined } }));

const SORTED: Card[] = ['3H', 'TH', '5S', 'QS', '4D'];

async function arranger(onSort = () => undefined) {
  const { HandArranger } = await import('../../src/renderer/table/hand-arranger.js');
  const a = new HandArranger(onSort);
  a.enabled = true;
  return a;
}

function tap(el: Element): void {
  el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0, pointerType: 'mouse' }));
}

describe('HandArranger', () => {
  it('shows the automatic order and hides Sort until a card is moved', async () => {
    const a = await arranger();
    expect(a.order(SORTED)).toEqual(SORTED);
    expect(a.sortBtn.hidden).toBe(true);
  });

  it('previews a dragged card at its slot, then keeps the new order on drop', async () => {
    const a = await arranger();
    a.start('3H');
    expect(a.hover(null)).toBe(false); // held above the hand: nothing moves yet
    expect(a.hover(3)).toBe(true);
    expect(a.hover(3)).toBe(false);
    expect(a.order(SORTED)).toEqual(['TH', '5S', 'QS', '3H', '4D']);
    expect(a.drop(SORTED, 'low-left')).toBe(true);
    expect(a.drag).toBeNull();
    expect(a.isCustom).toBe(true);
    expect(a.sortBtn.hidden).toBe(false);
    // A drawn card joins next to its neighbour in the automatic order (after the 5♠).
    expect(a.order(['3H', 'TH', '5S', '9S', 'QS', '4D'])).toEqual(['TH', '5S', '9S', 'QS', '3H', '4D']);
  });

  it('forgets an order dropped back into the automatic one, or a drop away from the hand', async () => {
    const a = await arranger();
    a.start('3H');
    a.hover(2);
    a.drop(SORTED, 'low-left');
    a.start('3H');
    a.hover(0);
    expect(a.drop(SORTED, 'low-left')).toBe(true);
    expect(a.isCustom).toBe(false);
    expect(a.sortBtn.hidden).toBe(true);
    a.start('TH');
    expect(a.drop(SORTED, 'low-left')).toBe(false);
  });

  it('Sort puts the hand back in order', async () => {
    const onSort = vi.fn();
    const a = await arranger(onSort);
    a.start('4D');
    a.hover(0);
    a.drop(SORTED, 'low-left');
    tap(a.sortBtn);
    expect(onSort).toHaveBeenCalledOnce();
    expect(a.order(SORTED)).toEqual(SORTED);
    expect(a.sortBtn.hidden).toBe(true);
  });

  it('a new Card order setting re-sorts the hand; other changes keep it', async () => {
    const a = await arranger();
    a.start('4D');
    a.hover(0);
    a.drop(SORTED, 'low-left');
    a.checkSetting('low-left');
    expect(a.isCustom).toBe(true);
    a.checkSetting('low-right');
    expect(a.isCustom).toBe(false);
  });

  it('turning off (dealing) drops any drag and hides Sort', async () => {
    const a = await arranger();
    a.start('4D');
    a.hover(0);
    a.drop(SORTED, 'low-left');
    a.start('TH');
    a.enabled = false;
    expect(a.drag).toBeNull();
    expect(a.sortBtn.hidden).toBe(true);
  });
});
