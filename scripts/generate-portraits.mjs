#!/usr/bin/env node
/**
 * Character portrait generator for the Classic Casino theme (spec 07 §Character portraits, D-110).
 *
 * Writes assets/themes/classic-casino/portraits/<characterId>/<expression>.svg for each expression
 * (neutral, happy, annoyed, smug): a head-and-shoulders cartoon on a round background, in the inked
 * style (bold dark outlines, two-tone shading). All artwork is drawn from geometry in this file and is
 * original work of The FreeKards Contributors (MIT); nothing was traced or copied from other art.
 *
 * Usage: node scripts/generate-portraits.mjs     (output is deterministic; commit the results)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'themes', 'classic-casino', 'portraits');

export const EXPRESSIONS = ['neutral', 'happy', 'annoyed', 'smug'];

/** The inked style: every shape outlined in dark brown, LW units wide. */
const LINE = '#2e1d12';
const LW = 5;

const f = (n) => Math.round(n * 10) / 10;
const stroke = (k = 1) => ` stroke="${LINE}" stroke-width="${f(LW * k)}" stroke-linejoin="round" stroke-linecap="round"`;

/** The round frame every portrait is drawn in: a 512 viewBox, clipped to a circle. */
function frame(bg, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><radialGradient id="bg" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
<clipPath id="c"><circle cx="256" cy="256" r="256"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="512" height="512" fill="url(#bg)"/>
<g transform="translate(256 296) scale(1.24) translate(-256 -292)">
${body}
</g></g></svg>
`;
}

// ---------------------------------------------------------------- Gus ("Grumbles")
// Stocky, late 60s: bushy white eyebrows doing most of the talking, a flat cap, a big ruddy nose,
// a brown cardigan over an open-collared shirt. Default expression: an unimpressed squint.

const GUS = {
  bg: ['#e8d9bd', '#a88a62'],
  skin: '#f1c6a3',
  skinShade: '#dca385',
  nose: '#eeb08f',
  noseShade: '#d9917a',
  noseTip: 'rgba(214, 96, 80, 0.35)',
  blush: 'rgba(225, 110, 95, 0.22)',
  hair: '#f4f2ee',
  hairShade: '#cfcac2',
  cap: '#6f675d',
  capShade: '#57504a',
  capFleck: '#8a8174',
  cardigan: '#7b4a2b',
  cardiganShade: '#633a21',
  shirt: '#cfdbe6',
  shirtShade: '#a9bccd',
  eye: '#2b1f17',
  mouth: '#6b2a22',
  teeth: '#fbf6ee',
  button: '#d9c39a',
};

/** A bushy brow: a chain of overlapping circles along a curve, with wisps on top. side −1 = our left. */
function gusBrow(side, e) {
  const C = GUS;
  const lift = { neutral: 0, happy: 12, annoyed: -6, smug: side === 1 ? 18 : -2 }[e];
  // How far the inner end sits below the outer: annoyed pulls the inner ends down hard.
  const innerDrop = { neutral: 8, happy: -4, annoyed: 22, smug: side === 1 ? -6 : 10 }[e];
  const y0 = 256 - lift;
  const outer = { x: 256 + side * 84, y: y0 + 6 };
  const inner = { x: 256 + side * 22, y: y0 + innerDrop };
  const arch = { x: (outer.x + inner.x) / 2, y: Math.min(outer.y, inner.y) - (e === 'happy' ? 20 : 12) };
  const radii = [10, 13.5, 16, 17, 16.5, 14, 11];
  const pts = radii.map((r, i) => {
    const t = i / (radii.length - 1);
    const x = (1 - t) ** 2 * outer.x + 2 * (1 - t) * t * arch.x + t ** 2 * inner.x;
    const y = (1 - t) ** 2 * outer.y + 2 * (1 - t) * t * arch.y + t ** 2 * inner.y;
    return { x, y, r };
  });
  const ew = LW * 0.8;
  let out = pts.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r + ew)}" fill="${LINE}"/>`).join('');
  out += pts.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}" fill="${C.hair}"/>`).join('');
  out += pts.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y + p.r * 0.45)}" r="${f(p.r * 0.55)}" fill="${C.hairShade}" opacity="0.7"/>`).join('');
  out += [1, 3, 5]
    .map((i) => {
      const p = pts[i];
      const dx = side * (i - 3) * -2.5;
      return `<path d="M${f(p.x)} ${f(p.y - p.r + 2)} q ${f(dx + side * -4)} -12 ${f(dx + side * -10)} -14" fill="none" stroke="${C.hair}" stroke-width="4" stroke-linecap="round"/>`;
    })
    .join('');
  return out;
}

function gusEye(side, e) {
  const C = GUS;
  const x = 256 + side * 42;
  const y = 291;
  const bag = `<path d="M${x - 15} ${y + 13} Q ${x} ${y + 21} ${x + 15} ${y + 12}" fill="none" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
  if (e === 'happy') {
    const crowsFeet = `<path d="M${x + side * 20} ${y - 2} l ${side * 9} -5 M${x + side * 21} ${y + 5} l ${side * 10} 2" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
    return `<path d="M${x - 14} ${y + 4} Q ${x} ${y - 10} ${x + 14} ${y + 4}" fill="none" stroke="${C.eye}" stroke-width="5.5" stroke-linecap="round"/>${crowsFeet}${bag}`;
  }
  if (e === 'neutral' || e === 'annoyed') {
    // A narrow almond under a heavy upper lid.
    const h = e === 'annoyed' ? 4 : 6;
    const tilt = e === 'annoyed' ? side * -5 : side * -1;
    return `<path d="M${x - 14} ${y + tilt} Q ${x} ${y - h} ${x + 14} ${y - tilt} Q ${x} ${y + h + 2} ${x - 14} ${y + tilt} Z" fill="${C.eye}"/>
<path d="M${x - 17} ${y - 3 + tilt} Q ${x} ${y - h - 6} ${x + 17} ${y - 3 - tilt}" fill="none" stroke="${C.skinShade}" stroke-width="4" stroke-linecap="round"/>${bag}`;
  }
  // smug: half-lidded, looking sideways.
  return `<ellipse cx="${x + 4}" cy="${y + 2}" rx="9" ry="7" fill="${C.eye}"/>
<path d="M${x - 16} ${y - 1} L ${x + 16} ${y - 1}" stroke="${C.skinShade}" stroke-width="5" stroke-linecap="round"/>
<rect x="${x - 16}" y="${y - 14}" width="32" height="12" fill="${C.skin}"/>${bag}`;
}

function gusMouth(e) {
  const C = GUS;
  const y = 377;
  switch (e) {
    case 'neutral':
      return `<path d="M226 ${y + 2} Q 256 ${y - 3} 286 ${y + 4}" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>
<path d="M244 ${y + 12} Q 256 ${y + 15} 268 ${y + 12}" fill="none" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
    case 'happy':
      return `<path d="M220 ${y - 6} Q 256 ${y + 34} 292 ${y - 6} Q 256 ${y + 2} 220 ${y - 6} Z" fill="${C.mouth}"${stroke(0.8)}/>
<path d="M228 ${y - 3} Q 256 ${y + 5} 284 ${y - 3} L 280 ${y + 6} Q 256 ${y + 11} 232 ${y + 6} Z" fill="${C.teeth}"/>
<path d="M214 ${y - 9} q -6 6 -2 12 M298 ${y - 9} q 6 6 2 12" fill="none" stroke="${C.skinShade}" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'annoyed':
      return `<path d="M228 ${y + 9} Q 256 ${y - 9} 284 ${y + 9}" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>
<path d="M222 ${y + 12} l -5 5 M290 ${y + 12} l 5 5" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
    default:
      // smug: a lopsided half-smile.
      return `<path d="M232 ${y + 4} Q 262 ${y + 8} 288 ${y - 9}" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>
<path d="M293 ${y - 14} q 5 6 1 13" fill="none" stroke="${C.skinShade}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
}

function gus(e) {
  const C = GUS;
  const st = stroke();
  // Drawn back to front: neck, shoulders, ears, head, face, hair, cap, eyes, brows, nose, mouth.
  const neck = `<rect x="206" y="380" width="100" height="70" fill="${C.skin}"${st}/><path d="M206 395 Q256 430 306 395 L306 420 Q256 450 206 420 Z" fill="${C.skinShade}"/>`;
  const body = `<path d="M66 512 C76 448 150 424 206 418 L 256 476 L 306 418 C362 424 436 448 446 512 Z" fill="${C.shirt}"${st}/>
<path d="M206 418 L 234 440 L 222 462 Z M306 418 L 278 440 L 290 462 Z" fill="${C.shirtShade}"${stroke(0.7)}/>
<path d="M66 512 C76 448 150 424 206 418 L 244 512 Z" fill="${C.cardigan}"${st}/><path d="M446 512 C436 448 362 424 306 418 L 268 512 Z" fill="${C.cardigan}"${st}/>
<path d="M66 512 C72 478 100 456 132 444 L 150 512 Z M446 512 C440 478 412 456 380 444 L 362 512 Z" fill="${C.cardiganShade}" opacity="0.8"/>
<circle cx="236" cy="482" r="5" fill="${C.button}"${stroke(0.5)}/><circle cx="241" cy="505" r="5" fill="${C.button}"${stroke(0.5)}/>`;
  const ears = [-1, 1]
    .map((sd) => {
      const x = 256 + sd * 105;
      return `<ellipse cx="${x}" cy="292" rx="20" ry="31" fill="${C.skin}"${st}/><ellipse cx="${x + sd * 3}" cy="292" rx="9" ry="16" fill="${C.skinShade}"/>`;
    })
    .join('');
  // Stocky and wide, with jowls.
  const head = `<path d="M150 250 C150 180 200 150 256 150 C312 150 362 180 362 250 C364 300 360 340 345 365 C330 395 295 414 256 414 C217 414 182 395 167 365 C152 340 148 300 150 250 Z" fill="${C.skin}"${st}/>
<path d="M150 300 C150 345 175 390 220 410 C190 400 165 360 160 300 Z" fill="${C.skinShade}" opacity="0.5"/>`;
  const face = `<path d="M156 246 C210 232 302 232 356 246 L 356 262 C300 250 212 250 156 262 Z" fill="${C.skinShade}" opacity="0.55"/>
<path d="M178 352 Q 186 384 214 398 M334 352 Q 326 384 298 398" fill="none" stroke="${C.skinShade}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M220 336 Q 206 356 214 378 M292 336 Q 306 356 298 378" fill="none" stroke="${C.skinShade}" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="192" cy="342" rx="20" ry="13" fill="${C.blush}"/><ellipse cx="320" cy="342" rx="20" ry="13" fill="${C.blush}"/>`;
  const hair = [-1, 1]
    .map((sd) => {
      const x0 = 256 + sd * 104;
      return `<path d="M${x0} 236 C${x0 - sd * 16} 256 ${x0 - sd * 12} 288 ${x0 + sd * 2} 302 C${x0 + sd * 8} 285 ${x0 + sd * 10} 262 ${x0 + sd * 18} 246 Z" fill="${C.hair}"${stroke(0.8)}/>`;
    })
    .join('');
  // Flat cap: low and wide, the brim over the forehead, tweed flecks, a seam.
  const cap = `<path d="M150 244 C156 252 356 252 364 244 C370 236 362 228 352 228 L 160 228 C150 228 144 236 150 244 Z" fill="${C.capShade}"${st}/>
<path d="M122 232 C114 196 150 164 214 156 C266 150 330 148 370 164 C402 178 404 214 392 230 C340 222 300 236 256 236 C200 236 160 226 122 232 Z" fill="${C.cap}"${st}/>
<path d="M138 220 C140 196 170 176 214 170 C190 184 172 200 166 222 Z" fill="${C.capFleck}" opacity="0.55"/>
<path d="M136 230 C180 224 210 232 256 232 C300 232 340 220 388 226 L 386 232 C340 228 300 238 256 238 C210 238 176 230 136 236 Z" fill="${C.capShade}" opacity="0.7"/>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${172 + i * 28} ${184 + (i % 2) * 8} l 7 5 l 7 -5" fill="none" stroke="${C.capShade}" stroke-width="2.5" opacity="0.55"/>`).join('')}
<path d="M214 156 C226 176 232 206 236 234" fill="none" stroke="${C.capShade}" stroke-width="3" opacity="0.6"/>`;
  // A big bulbous nose, ruddy at the tip.
  const ny = 330;
  const nose = `<path d="M256 ${ny - 30} C 236 ${ny - 26} 226 ${ny - 2} 230 ${ny + 12} C 236 ${ny + 28} 276 ${ny + 28} 282 ${ny + 12} C 286 ${ny - 2} 276 ${ny - 26} 256 ${ny - 30} Z" fill="${C.nose}"${st}/>
<path d="M236 ${ny + 14} C 244 ${ny + 24} 268 ${ny + 24} 276 ${ny + 14} C 268 ${ny + 18} 244 ${ny + 18} 236 ${ny + 14} Z" fill="${C.noseShade}"/>
<ellipse cx="256" cy="${ny + 6}" rx="20" ry="14" fill="${C.noseTip}"/>
<ellipse cx="247" cy="${ny - 6}" rx="6" ry="4" fill="#fff" opacity="0.45"/>`;
  return frame(
    C.bg,
    [neck, body, ears, head, face, hair, cap, gusEye(-1, e), gusEye(1, e), gusBrow(-1, e), gusBrow(1, e), nose, gusMouth(e)].join('\n'),
  );
}

/** Characters with portrait art. A character missing here keeps the placeholder circle (spec 12 §4). */
const PORTRAITS = { gus };

for (const [id, draw] of Object.entries(PORTRAITS)) {
  const dir = join(outDir, id);
  mkdirSync(dir, { recursive: true });
  for (const e of EXPRESSIONS) writeFileSync(join(dir, `${e}.svg`), draw(e));
}
console.log(`wrote ${Object.keys(PORTRAITS).length * EXPRESSIONS.length} portraits to ${outDir}`);
