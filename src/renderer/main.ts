/**
 * Renderer entry point: screen flow (spec 12 §1). Each game's setup screen and table start live in
 * games/<game>.ts; this file has the menu, the player screens, and the demo-hash routing.
 * Demo hashes for development screenshots (scripts/capture.cjs):
 *   #setup                         the Hearts setup screen
 *   #sound[&tracks]                the main menu with the Sound panel open (and its track list)
 *   #settings                      the main menu with the Settings panel open
 *   #welcome / #who / #stats[&regulars]  first-run name entry, the player picker, the stats page (on the regulars' leaderboard)
 *   #about[&licenses]              the About & Credits screen (on its Licenses tab)
 *   (add &record to a #hearts autoplay demo to record its result for the active player)
 *   #hearts&seed=7&autoplay&speed=3  a Hearts game with fixed seed, optionally self-playing
 *   #spades-setup                  the Spades setup screen
 *   #spades&seed=7&autoplay&speed=3[&target=500]  a Spades game (same options as #hearts)
 *   #gin-setup / #rummy500-setup   the Gin Rummy / Rummy 500 setup screen
 *   #gin&seed=7&autoplay&speed=3 / #rummy500&seed=7&autoplay&speed=3  a game (same options as #hearts)
 *   #poker-setup / #poker&seed=7&autoplay&speed=3[&stakes=medium]  Five-Card Draw setup / a self-playing table
 *   #solitaire-setup / #solitaire&game=klondike&option=3&seed=7[&autoplay&speed=3][&highlight]  Solitaire setup / a game
 *                                  (game: klondike, freecell, spider, pyramid, golf; option: Klondike draw or Spider suits;
 *                                  &highlight turns on Highlight matches)
 *   #kings-setup / #kings&seed=7[&autoplay&speed=3][&players=2|3|4][&draw=start][&must][&target=50|one]
 *                                  Kings Corners setup / a game (same options as #hearts, plus the rule options)
 *   #blackjack-setup / #blackjack&seed=7[&autoplay&speed=3][&stakes=medium][&regulars=0-4][&decks=1|2|6][&h17][&surrender]
 *                                  Blackjack setup / a table (same options as #poker, plus the rule options)
 *   &felt=blue                     with any of the above: show that table felt instead of the player's
 */
import { audio } from './audio.js';
import { loadSettings } from './settings.js';
import { activeProfile, activeSettings, allProfiles, loadProfiles, onProfilesChanged } from './profiles.js';
import { showNameEntry, showProfilePage, showWhoIsPlaying } from './profile-screens.js';
import { showAbout } from './credits.js';
import { showMainMenu } from './main-menu.js';
import { menu, setMenu, stage } from './app.js';
import type { profile } from '../logic/index.js';
import * as hearts from './games/hearts.js';
import * as spades from './games/spades.js';
import * as rummy from './games/rummy.js';
import * as kings from './games/kings.js';
import * as poker from './games/poker.js';
import * as solitaire from './games/solitaire.js';
import * as blackjack from './games/blackjack.js';

// Native-app feel: no browser context menu, no ctrl+wheel zoom (spec runtimes/electron.md).
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey) e.preventDefault();
  },
  { passive: false },
);

audio.setVolumes(loadSettings().volumes);
audio.setMusicChoice(loadSettings().musicTrack);
void audio.preloadCues();
audio.startMusic();

function showMenu(): void {
  showMainMenu(
    stage,
    {
      playHearts: hearts.heartsSetup,
      playSpades: spades.spadesSetup,
      playRummy500: () => rummy.twoPlayerSetup('rummy500'),
      playGin: () => rummy.twoPlayerSetup('gin'),
      playPoker: poker.pokerSetup,
      playSolitaire: solitaire.solitaireSetup,
      playKings: kings.kingsSetup,
      playBlackjack: blackjack.blackjackSetup,
      quit: () => window.close(),
      stats: statsPage,
      switchPlayer: whoIsPlaying,
      about: aboutPage,
    },
    activeProfile(),
  );
}
setMenu(showMenu);

/** Legacy device-wide Hearts preferences seed the first profile's preferences (D-049). */
function legacyPrefs(): profile.HeartsPrefs {
  const s = loadSettings();
  return { difficulty: s.difficulty, ruleSet: s.ruleSet, opponents: s.opponents };
}

function welcome(): void {
  showNameEntry(stage, { firstRun: true, prefs: legacyPrefs(), onDone: menu });
}

function addPlayer(): void {
  showNameEntry(stage, { firstRun: false, onDone: menu, onCancel: whoIsPlaying });
}

function whoIsPlaying(): void {
  showWhoIsPlaying(stage, { onPicked: menu, onAdd: addPlayer });
}

function statsPage(): void {
  showProfilePage(stage, { onBack: menu, onDeletedLast: welcome });
}

function aboutPage(): void {
  showAbout(stage, { onBack: menu });
}

const hash = new URLSearchParams(location.hash.slice(1));

/** Show the active player's table felt (spec 16 §6), and follow changes to it. */
function followTableFelt(): void {
  const override = hash.get('felt');
  const show = () => (document.documentElement.dataset['felt'] = override ?? activeSettings().tableFelt);
  show();
  onProfilesChanged(show);
}

/** Each game's demo hashes (#<game>-setup, #<game>&seed=…), in the order they are checked. */
const GAME_ROUTES = [hearts.route, spades.route, rummy.route, solitaire.route, kings.route, poker.route, blackjack.route];

async function start(): Promise<void> {
  await loadProfiles();
  followTableFelt();
  for (const route of GAME_ROUTES) if (route(hash)) return;
  if (hash.has('welcome')) return welcome();
  if (hash.has('who')) return whoIsPlaying();
  if (hash.has('stats')) {
    statsPage();
    if (hash.has('regulars'))
      document
        .querySelectorAll<HTMLElement>('.stats-section:last-child .stats-tabs button')[1]
        ?.dispatchEvent(new PointerEvent('pointerup', { button: 0 }));
    return;
  }
  if (hash.has('about')) {
    aboutPage();
    if (hash.has('licenses'))
      document.querySelectorAll('.about-tabs button')[1]?.dispatchEvent(new PointerEvent('pointerup', { button: 0 }));
    return;
  }
  if (hash.has('settings')) {
    menu();
    document.querySelectorAll('.menu-footer button')[1]?.dispatchEvent(new PointerEvent('pointerup', { button: 0 }));
    return;
  }
  if (hash.has('sound')) {
    menu();
    document.querySelector('.menu-footer button')?.dispatchEvent(new PointerEvent('pointerup', { button: 0 }));
    if (hash.has('tracks')) document.querySelector('.track-button')?.dispatchEvent(new PointerEvent('pointerup', { button: 0 }));
    return;
  }
  // Normal launch (D-049): first run asks for a name; several players get the picker.
  if (allProfiles().length === 0) welcome();
  else if (allProfiles().length > 1) whoIsPlaying();
  else menu();
}
void start();
