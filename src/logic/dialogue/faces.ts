/**
 * Faces (spec 08 §Faces, D-112): which expression a computer player shows when a dialogue trigger is
 * offered to them. The table is content, in spec/content/expressions.json. Engine-neutral.
 */
import type { CharacterDef, DialogueCandidate } from './types.js';

export const FACES = ['neutral', 'happy', 'annoyed', 'smug', 'surprised', 'sad', 'thinking'] as const;
export type Face = (typeof FACES)[number];

export interface ExpressionTable {
  schemaVersion: 1;
  /** The face for each trigger. */
  triggers: Record<string, Face>;
  /** Per-character exceptions, by character id then trigger. */
  characters: Record<string, Record<string, Face>>;
}

/** The face a character shows for a trigger ('neutral' when the table doesn't say). */
export function faceFor(table: ExpressionTable, characterId: string, trigger: string): Face {
  return table.characters[characterId]?.[trigger] ?? table.triggers[trigger] ?? 'neutral';
}

/**
 * The faces one game moment calls for: for each seat offered a trigger, the face for its
 * highest-weight trigger (the first one listed, on a tie). Seats whose face would be neutral are left out.
 */
export function reactionFaces(
  table: ExpressionTable,
  seats: readonly (CharacterDef | null)[],
  candidates: readonly DialogueCandidate[],
): Map<number, Face> {
  const best = new Map<number, DialogueCandidate>();
  for (const c of candidates) {
    const prev = best.get(c.seat);
    if (!prev || c.weight > prev.weight) best.set(c.seat, c);
  }
  const out = new Map<number, Face>();
  for (const [seat, c] of best) {
    const who = seats[seat];
    if (!who) continue;
    const face = faceFor(table, who.id, c.trigger);
    if (face !== 'neutral') out.set(seat, face);
  }
  return out;
}
