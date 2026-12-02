/**
 * What every game's screens share (spec 12 §1): the stage, the one table on it, the way back to the
 * main menu, demo options from the URL hash, and the guest profile used without a player.
 */
import { casino, profile } from '../logic/index.js';
import { Stage } from './stage.js';
import { REGULARS } from './profiles.js';

export const stage = new Stage(document.getElementById('app')!);

/** A game table: started by showTable, destroyed when another screen takes over. */
interface Table {
  run(): Promise<void>;
  destroy(): void;
}

let current: Table | null = null;

/** Close the table (if any) and clear the stage for a new screen. */
export function clearTable(): void {
  current?.destroy();
  current = null;
  stage.clear();
}

/** Put a new table on the stage and start it. */
export function showTable(t: Table): void {
  current = t;
  void t.run();
}

let goToMenu: () => void = () => undefined;
/** main.ts registers the main menu, so game screens can go back to it without importing main. */
export function setMenu(fn: () => void): void {
  goToMenu = fn;
}
export function menu(): void {
  current?.destroy();
  current = null;
  goToMenu();
}

/** Demo and testing options for a table (scripts/capture.cjs): a fixed seed, self-play, speed, recording. */
export type Demo = { seed?: number; autoplay?: boolean; speed?: number; record?: boolean };

export function demoFrom(hash: URLSearchParams): Demo {
  return {
    seed: Number(hash.get('seed') ?? 1),
    autoplay: hash.has('autoplay'),
    speed: Number(hash.get('speed') ?? 1),
    record: hash.has('record'),
  };
}

/** Without a profile (browser preview, demos), the betting games use a throwaway guest with the usual 500. */
export function guestProfile(): profile.Profile {
  return casino.syncRegulars(profile.createProfile('Guest', 'guest', new Date().toISOString()), REGULARS);
}
