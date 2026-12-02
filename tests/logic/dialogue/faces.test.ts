import { describe, expect, it } from 'vitest';
import {
  ALL_TRIGGERS,
  FACES,
  faceFor,
  reactionFaces,
  type CharacterDef,
  type ExpressionTable,
  type RosterDef,
} from '../../../src/logic/dialogue/index.js';
import table from '../../../spec/content/expressions.json';

const T = table as ExpressionTable;

async function loadRoster(): Promise<CharacterDef[]> {
  const roster = (await import('../../../spec/content/characters/roster.json')).default as RosterDef;
  return Promise.all(
    roster.characters.map(async (id) => (await import(`../../../spec/content/characters/${id}.json`)).default as CharacterDef),
  );
}

describe('faces (spec 08 §Faces, D-112)', () => {
  it('gives every trigger a known face, and every exception is for a real character and trigger', async () => {
    const roster = await loadRoster();
    for (const t of ALL_TRIGGERS) expect(FACES, t).toContain(T.triggers[t]);
    for (const t of Object.keys(T.triggers)) expect(ALL_TRIGGERS, t).toContain(t);
    for (const [id, faces] of Object.entries(T.characters)) {
      expect(roster.map((c) => c.id)).toContain(id);
      for (const [t, face] of Object.entries(faces)) {
        expect(ALL_TRIGGERS, `${id} ${t}`).toContain(t);
        expect(FACES, `${id} ${t}`).toContain(face);
      }
    }
    // Every trigger a character has lines for has a face.
    for (const c of roster) for (const t of Object.keys(c.lines)) expect(FACES, `${c.id} ${t}`).toContain(faceFor(T, c.id, t));
  });

  it("uses a character's exception over the default", () => {
    expect(faceFor(T, 'reginald', 'game.won.human')).toBe('annoyed');
    expect(faceFor(T, 'dot', 'game.won.human')).toBe('happy');
    expect(faceFor(T, 'chad', 'hearts.queen_taken.self')).toBe('annoyed');
    expect(faceFor(T, 'gus', 'no.such.trigger')).toBe('neutral');
  });

  it("picks each seat's strongest trigger, skipping the player's seat and neutral faces", async () => {
    const [gus, dot, chad] = await loadRoster();
    const seats = [null, gus!, dot!, chad!];
    const faces = reactionFaces(T, seats, [
      { seat: 0, trigger: 'game.start', weight: 0.5 },
      { seat: 1, trigger: 'hearts.hearts_broken.other', weight: 0.3 },
      { seat: 1, trigger: 'hearts.queen_taken.self', weight: 1 },
      { seat: 2, trigger: 'hearts.queen_taken.other', weight: 1 },
      { seat: 3, trigger: 'solitaire.start', weight: 0.8 },
    ]);
    expect(faces.get(1)).toBe('annoyed');
    expect(faces.get(2)).toBe('smug');
    expect(faces.get(3)).toBe('happy');
    expect(faces.has(0)).toBe(false);
    expect(reactionFaces(T, [null, gus!], [{ seat: 1, trigger: 'solitaire.start', weight: 0.8 }]).has(1)).toBe(false);
  });
});
