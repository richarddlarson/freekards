import { describe, expect, it } from 'vitest';
import type { CharacterDef, RosterDef } from '../../../src/logic/dialogue/index.js';
import respellings from '../../../spec/content/voice-respellings.json';

/**
 * Voice respellings (spec 08 §Dialogue, D-109). The text-to-speech engine spells out a word with no
 * vowels ("Hmph" becomes "H-M-P-H"), so every such word in a line must be respelled for the engine
 * or listed as one it already says well.
 */
const VOWEL = /[aeiouy]/i;

describe('voice respellings (spec/content/voice-respellings.json)', () => {
  const respell = respellings.respell as Record<string, string>;
  const fine = new Set(respellings.fine);

  it('every respelling is said as a word', () => {
    for (const [from, to] of Object.entries(respell)) {
      expect(from, from).toBe(from.toLowerCase());
      expect(VOWEL.test(to) || fine.has(to), `${from} -> ${to}`).toBe(true);
    }
  });

  it('no line has a vowel-less word the engine would spell out', async () => {
    const roster = (await import('../../../spec/content/characters/roster.json')).default as RosterDef;
    const missing: string[] = [];
    for (const id of roster.characters) {
      const c = (await import(`../../../spec/content/characters/${id}.json`)).default as CharacterDef;
      for (const lines of Object.values(c.lines)) {
        for (const line of lines) {
          // Words of two or more letters, contractions ("I'll") whole; digits ("1370s") split off.
          for (const w of line.text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []) {
            if (w.length < 2) continue;
            const lw = w.toLowerCase();
            if (VOWEL.test(lw) || lw in respell || fine.has(lw)) continue;
            missing.push(`${line.id}: ${w}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
