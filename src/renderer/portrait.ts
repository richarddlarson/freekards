/**
 * A character's face in a round frame (spec 12 §4, D-110): the portrait image when the character has
 * one, otherwise the placeholder, a colored circle with the first letter of the nickname.
 */
import type { dialogue } from '../logic/index.js';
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
