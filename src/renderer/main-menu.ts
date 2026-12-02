/** The main menu (spec 12 §1): the player bar, a play button per game, and Sound, Settings, About, Quit. */
import { coinBadge, playerBadge } from './profile-screens.js';
import type { profile } from '../logic/index.js';
import { h, onTap, type Stage } from './stage.js';
import { soundSettingsPanel } from './sound-settings.js';
import { settingsPanel } from './settings-panel.js';

export function showMainMenu(
  stage: Stage,
  actions: {
    playHearts(): void;
    playSpades(): void;
    playRummy500(): void;
    playGin(): void;
    playPoker(): void;
    playSolitaire(): void;
    playKings(): void;
    playBlackjack(): void;
    quit(): void;
    stats(): void;
    switchPlayer(): void;
    about(): void;
  },
  player: profile.Profile | null,
): void {
  stage.clear();
  const screen = h('div', 'screen menu-screen');
  if (player) {
    // Player bar (spec 15 §4): who's playing, their KardCoins, Stats and Switch player.
    const bar = h('div', 'player-bar');
    const who = h('div', 'player-chip');
    who.append(playerBadge(player, 'player-face small'), h('span', 'player-name', player.name), coinBadge(player.coins));
    const stats = h('button', 'choice', 'My stats');
    const sw = h('button', 'choice', 'Switch player');
    onTap(stats, actions.stats);
    onTap(sw, actions.switchPlayer);
    bar.append(who, stats, sw);
    screen.append(bar);
  }
  screen.append(h('h1', 'title', 'FreeKards'), h('p', 'subtitle', 'Classic card games with friendly faces'));
  const list = h('div', 'menu-list');
  const hearts = h('button', 'big-button play', 'Play Hearts');
  onTap(hearts, actions.playHearts);
  const spadesBtn = h('button', 'big-button play', 'Play Spades');
  onTap(spadesBtn, actions.playSpades);
  const rummy500Btn = h('button', 'big-button play', 'Play Rummy 500');
  onTap(rummy500Btn, actions.playRummy500);
  const ginBtn = h('button', 'big-button play', 'Play Gin Rummy');
  onTap(ginBtn, actions.playGin);
  const pokerBtn = h('button', 'big-button play', 'Play Poker');
  onTap(pokerBtn, actions.playPoker);
  const solitaireBtn = h('button', 'big-button play', 'Play Solitaire');
  onTap(solitaireBtn, actions.playSolitaire);
  const kingsBtn = h('button', 'big-button play long', 'Play Kings Corners');
  onTap(kingsBtn, actions.playKings);
  const blackjackBtn = h('button', 'big-button play', 'Play Blackjack');
  onTap(blackjackBtn, actions.playBlackjack);
  list.append(hearts, spadesBtn, rummy500Btn, ginBtn, kingsBtn, pokerBtn, solitaireBtn, blackjackBtn);
  const sound = h('button', 'big-button quiet', 'Sound');
  onTap(sound, () => {
    const overlay = h('div', 'overlay centered');
    overlay.append(soundSettingsPanel(() => overlay.remove()));
    screen.append(overlay);
  });
  const settings = h('button', 'big-button quiet', 'Settings');
  onTap(settings, () => {
    const overlay = h('div', 'overlay centered');
    overlay.append(settingsPanel(() => overlay.remove()));
    screen.append(overlay);
  });
  const about = h('button', 'big-button quiet', 'About');
  onTap(about, actions.about);
  const quit = h('button', 'big-button quiet', 'Quit');
  onTap(quit, actions.quit);
  const footer = h('div', 'menu-footer');
  footer.append(sound, settings, about, quit);
  list.append(footer);
  screen.append(list);
  stage.el.append(screen);
}
