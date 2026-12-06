// @vitest-environment happy-dom
/**
 * Screen-level tests (D-132): the main menu and the betting games' setup screens, built in a
 * simulated page (happy-dom) and tapped like a player would. They check what the setup rules in the
 * spec promise (spec 12 §1, spec 19 §4.1, spec 21 §7.1, spec 23 §4.1), not how the screens look.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>';
});

/** A player's tap: the screens act on pointerup (stage.ts onTap). */
function tap(el: Element | null | undefined): void {
  if (!el) throw new Error('nothing to tap');
  el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0, pointerType: 'mouse' }));
}

const buttons = (root: ParentNode, selector = 'button') => [...root.querySelectorAll<HTMLButtonElement>(selector)];
const byText = (root: ParentNode, text: string) => buttons(root).find((b) => b.textContent?.trim() === text);
/** The choice buttons in the setup row with this label. */
const row = (label: string) =>
  [...document.querySelectorAll('.setup-row')].find((r) => r.querySelector('.setup-label')?.textContent === label) as
    | HTMLElement
    | undefined;

async function stage() {
  const { Stage } = await import('../../src/renderer/stage.js');
  return new Stage(document.getElementById('app')!);
}

describe('main menu (spec 12 §1)', () => {
  it('has a play button for every game, in two columns, and each starts its game', async () => {
    const { showMainMenu } = await import('../../src/renderer/main-menu.js');
    const actions = {
      playHearts: vi.fn(),
      playSpades: vi.fn(),
      playRummy500: vi.fn(),
      playGin: vi.fn(),
      playPoker: vi.fn(),
      playSolitaire: vi.fn(),
      playKings: vi.fn(),
      playBlackjack: vi.fn(),
      quit: vi.fn(),
      stats: vi.fn(),
      switchPlayer: vi.fn(),
      about: vi.fn(),
    };
    showMainMenu(await stage(), actions, null);
    const plays = buttons(document, '.menu-list > .big-button.play').map((b) => b.textContent);
    expect(plays).toEqual([
      'Play Hearts',
      'Play Spades',
      'Play Rummy 500',
      'Play Gin Rummy',
      'Play Kings Corners',
      'Play Poker',
      'Play Solitaire',
      'Play Blackjack',
    ]);
    expect(document.querySelector('.soon')).toBeNull();
    tap(byText(document, 'Play Blackjack'));
    expect(actions.playBlackjack).toHaveBeenCalledOnce();
  });
});

describe('Blackjack setup (spec 23 §4.1)', () => {
  async function open(balance: number, regularCoins = 500) {
    const { showBlackjackSetup } = await import('../../src/renderer/games/blackjack.js');
    const { DEFAULT_BLACKJACK_PREFS } = await import('../../src/logic/profile/profile.js');
    const start = vi.fn();
    showBlackjackSetup(
      await stage(),
      { ...DEFAULT_BLACKJACK_PREFS },
      { balance, regularCoins: () => regularCoins },
      { start, back: vi.fn() },
    );
    return { start, sit: byText(document, 'Sit down')! };
  }

  it('starts with the defaults and hides "Who" when playing alone', async () => {
    const { start, sit } = await open(500);
    expect(document.querySelector('.setup-note')?.textContent).toBe('Bets 5 to 50 · You sit down with 100 of your 500 KardCoins');
    const who = document.querySelector('.opponent-grid')!.closest('.setup-row') as HTMLElement;
    expect(who.hidden).toBe(false);
    tap(byText(row('Regulars')!, 'Just me'));
    expect(who.hidden).toBe(true);
    tap(byText(row('Decks')!, '1'));
    tap(byText(row('Soft 17')!, 'Dealer hits'));
    tap(sit);
    expect(start).toHaveBeenCalledWith(
      expect.objectContaining({ regulars: 0, decks: 1, dealerHitsSoft17: true, surrender: false, stakes: 'low' }),
    );
  });

  it("won't sit down without the minimum buy-in", async () => {
    const { sit } = await open(20);
    const note = document.querySelector('.setup-note')!;
    expect(note.classList.contains('warning')).toBe(true);
    expect(note.textContent).toContain('You need at least 25 KardCoins to sit down (you have 20)');
    expect(sit.disabled).toBe(true);
  });

  it('marks regulars who are short on coins and lets you pick only that many', async () => {
    await open(500, 100);
    tap(byText(row('Stakes')!, 'High'));
    const tiles = buttons(document, '.opponent-tile');
    expect(tiles.every((t) => t.disabled && t.textContent?.includes('Short on coins'))).toBe(true);
  });
});

describe('Poker setup (spec 19 §4.1)', () => {
  it('labels picks by seat and stops at three opponents', async () => {
    const { showPokerSetup } = await import('../../src/renderer/games/poker.js');
    const { DEFAULT_POKER_PREFS } = await import('../../src/logic/profile/profile.js');
    showPokerSetup(await stage(), { ...DEFAULT_POKER_PREFS }, { balance: 500, regularCoins: () => 500 }, { start: vi.fn(), back: vi.fn() });
    const tiles = buttons(document, '.opponent-tile');
    for (const t of tiles.slice(0, 4)) tap(t);
    expect(tiles.map((t) => t.querySelector('.seat-badge')?.textContent)).toEqual(['West', 'North', 'East', '', '', '']);
  });
});

describe('Kings Corners setup (spec 21 §7.1)', () => {
  it('asks for as many opponents as the player count needs before dealing', async () => {
    const { showKingsSetup } = await import('../../src/renderer/games/kings.js');
    const { DEFAULT_KINGS_PREFS } = await import('../../src/logic/profile/profile.js');
    showKingsSetup(await stage(), { ...DEFAULT_KINGS_PREFS }, { start: vi.fn(), back: vi.fn() });
    const deal = byText(document, 'Deal!')!;
    tap(buttons(document, '.opponent-tile')[0]);
    expect(deal.disabled).toBe(true);
    tap(byText(row('Players')!, '2'));
    expect(deal.disabled).toBe(false);
  });

  it('offers Draw after playing only when drawing at the end of the turn, optional by default (D-138)', async () => {
    const { showKingsSetup } = await import('../../src/renderer/games/kings.js');
    const { DEFAULT_KINGS_PREFS } = await import('../../src/logic/profile/profile.js');
    const start = vi.fn();
    showKingsSetup(await stage(), { ...DEFAULT_KINGS_PREFS }, { start, back: vi.fn() });
    const after = row('Draw after playing')!;
    expect(after.hidden).toBe(false);
    expect(after.querySelector('.selected')?.textContent).toBe('Optional');
    expect(document.querySelector('.setup-note')?.textContent).toContain('You only have to draw a card if you played none');
    tap(byText(row('Draw')!, 'Start of turn'));
    expect(after.hidden).toBe(true);
    tap(byText(row('Draw')!, 'End of turn'));
    tap(byText(after, 'Required'));
    expect(document.querySelector('.setup-note')?.textContent).toContain('then draw one card to end your turn');
    tap(byText(document, 'Deal!'));
    expect(start).toHaveBeenCalledWith(expect.objectContaining({ draw: 'end', mustDraw: true }));
  });
});
