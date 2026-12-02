import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PORTRAITS = join(__dirname, '../../assets/themes/classic-casino/portraits');
const CHARACTERS = join(__dirname, '../../spec/content/characters');
const EXPRESSIONS = ['annoyed', 'blink', 'happy', 'neutral', 'sad', 'smug', 'surprised', 'thinking'];

describe('character portraits (spec 07 §Character portraits, D-110)', () => {
  it('cover every roster character, each with every expression and no broken numbers', () => {
    const roster = readdirSync(CHARACTERS)
      .filter((f) => f !== 'roster.json')
      .map((f) => f.replace(/\.json$/, ''));
    const drawn = readdirSync(PORTRAITS);
    expect(drawn.sort()).toEqual(roster.sort());
    for (const id of drawn) {
      expect(roster, id).toContain(id);
      expect(readdirSync(join(PORTRAITS, id)).sort(), id).toEqual(EXPRESSIONS.map((e) => `${e}.svg`));
      for (const e of EXPRESSIONS) {
        const svg = readFileSync(join(PORTRAITS, id, `${e}.svg`), 'utf8');
        expect(svg, `${id}/${e}`).toContain('viewBox="0 0 512 512"');
        expect(svg, `${id}/${e}`).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });
});
