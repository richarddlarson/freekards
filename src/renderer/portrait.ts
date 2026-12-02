/**
 * A character's face in a round frame (spec 12 §4, D-110): the portrait image when the character has
 * one, otherwise the placeholder, a colored circle with the first letter of the nickname. FaceAnimator
 * changes the face as the game goes (spec 08 §Faces, D-112).
 */
import { dialogue } from '../logic/index.js';
import { portraitColors, portraitUrl, type Expression } from './content.js';
import { h } from './stage.js';

export function characterFace(c: dialogue.CharacterDef, className = 'portrait-face', expression: Expression = 'neutral'): HTMLElement {
  const url = portraitUrl(c.id, expression);
  if (url) {
    const face = h('div', `${className} art`);
    const img = h('img');
    img.src = url;
    img.alt = '';
    img.draggable = false;
    face.append(img);
    return face;
  }
  const face = h('div', className, c.nickname.replace(/^The /, '').charAt(0));
  const [light, dark] = portraitColors(c.id);
  face.style.background = `radial-gradient(circle at 35% 30%, ${light}, ${dark})`;
  return face;
}

/** Spec 08 §Faces timing (D-112), in milliseconds. */
export const FACE_TIMING = {
  /** How long a reaction shows on a player who isn't speaking. */
  reactMs: 2600,
  /** A player's turn shows the thinking face only after this long, so quick turns don't flicker. */
  thinkDelayMs: 300,
  /** Time between blinks: a random value in this range. */
  blinkGapMs: [2500, 6500] as const,
  blinkMs: 150,
};

/**
 * Changes one portrait's face (D-112): a reaction for a while, the thinking face during the player's
 * turn, and otherwise the neutral face, blinking now and then. A reaction beats thinking, and thinking
 * beats neutral. Every face is loaded up front so switching never shows a blank frame.
 */
export class FaceAnimator {
  private reaction: Expression | null = null;
  private thinking = false;
  private blinking = false;
  private reactTimer = 0;
  private thinkTimer = 0;
  private blinkTimer = 0;
  private readonly keep: HTMLImageElement[] = [];

  constructor(
    private readonly img: HTMLImageElement,
    private readonly characterId: string,
  ) {
    for (const e of ['neutral', ...dialogue.FACES, 'blink'] as Expression[]) {
      const url = portraitUrl(characterId, e);
      if (!url) continue;
      const pre = new Image();
      pre.src = url;
      pre.decode().catch(() => {});
      this.keep.push(pre);
    }
    this.scheduleBlink();
  }

  /** Show a face for `ms`, then go back to what it was. */
  react(face: Expression, ms: number): void {
    clearTimeout(this.reactTimer);
    this.reaction = face === 'neutral' ? null : face;
    this.show();
    this.reactTimer = window.setTimeout(() => {
      this.reaction = null;
      this.show();
    }, ms);
  }

  /** The player's turn started or ended. */
  setTurn(on: boolean): void {
    clearTimeout(this.thinkTimer);
    if (on) {
      this.thinkTimer = window.setTimeout(() => {
        this.thinking = true;
        this.show();
      }, FACE_TIMING.thinkDelayMs);
    } else if (this.thinking) {
      this.thinking = false;
      this.show();
    }
  }

  destroy(): void {
    clearTimeout(this.reactTimer);
    clearTimeout(this.thinkTimer);
    clearTimeout(this.blinkTimer);
  }

  private show(): void {
    const face: Expression = this.reaction ?? (this.thinking ? 'thinking' : this.blinking ? 'blink' : 'neutral');
    const url = portraitUrl(this.characterId, face);
    if (url && this.img.getAttribute('src') !== url) this.img.src = url;
  }

  private scheduleBlink(): void {
    const [lo, hi] = FACE_TIMING.blinkGapMs;
    this.blinkTimer = window.setTimeout(
      () => {
        // Only the resting face blinks.
        if (this.reaction || this.thinking) return this.scheduleBlink();
        this.blinking = true;
        this.show();
        this.blinkTimer = window.setTimeout(() => {
          this.blinking = false;
          this.show();
          this.scheduleBlink();
        }, FACE_TIMING.blinkMs);
      },
      lo + Math.random() * (hi - lo),
    );
  }
}
