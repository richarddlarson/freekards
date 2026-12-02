/** Helpers the setup screens share (spec 12 §1). */
import { poker, type dialogue, type rules } from '../../logic/index.js';
import { characterFace } from '../portrait.js';
import { h, onTap } from '../stage.js';
import { openRules } from '../rules-panel.js';

type CharacterDef = dialogue.CharacterDef;

export function portraitBadge(c: CharacterDef, className = 'portrait-face'): HTMLElement {
  return characterFace(c, className);
}

/** The Rules button on a setup screen (spec 12 §10): opens that game's rules over the screen. */
export function rulesButton(screen: HTMLElement, game: rules.RulesGame): HTMLElement {
  const b = h('button', 'big-button secondary', 'Rules');
  onTap(b, () => openRules(screen, game));
  return b;
}


export const STAKES_LABELS: Record<poker.StakesId, string> = { low: 'Low', medium: 'Medium', high: 'High' };
