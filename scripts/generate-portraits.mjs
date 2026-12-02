#!/usr/bin/env node
/**
 * Character portrait generator for the Classic Casino theme (spec 07 §Character portraits, D-110).
 *
 * Writes assets/themes/classic-casino/portraits/<characterId>/<expression>.svg for each expression
 * (neutral, happy, annoyed, smug, surprised, sad, thinking, and a blink frame): a head-and-shoulders cartoon on a round background, in the inked
 * style (bold dark outlines, two-tone shading). All artwork is drawn from geometry in this file and is
 * original work of The FreeKards Contributors (MIT); nothing was traced or copied from other art.
 * Bernie's name tag is lettered from Fira Sans Condensed Bold (OFL-1.1) with opentype.js, as on the chips.
 *
 * Usage: node scripts/generate-portraits.mjs     (output is deterministic; commit the results)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'themes', 'classic-casino', 'portraits');

/**
 * The faces drawn for every character (spec 07 §Character portraits). `blink` is the neutral face with
 * the eyes shut, shown for a moment now and then so the characters look alive (D-112).
 */
export const EXPRESSIONS = ['neutral', 'happy', 'annoyed', 'smug', 'surprised', 'sad', 'thinking', 'blink'];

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
  const lift = {
    neutral: 0,
    happy: 12,
    annoyed: -6,
    smug: side === 1 ? 18 : -2,
    surprised: 22,
    sad: 2,
    thinking: side === 1 ? 14 : -4,
    blink: 0,
  }[e];
  // How far the inner end sits below the outer: annoyed pulls the inner ends down hard.
  const innerDrop = {
    neutral: 8,
    happy: -4,
    annoyed: 22,
    smug: side === 1 ? -6 : 10,
    surprised: -4,
    sad: -12,
    thinking: side === 1 ? 0 : 14,
    blink: 8,
  }[e];
  const y0 = 256 - lift;
  const outer = { x: 256 + side * 84, y: y0 + 6 };
  const inner = { x: 256 + side * 22, y: y0 + innerDrop };
  const arch = { x: (outer.x + inner.x) / 2, y: Math.min(outer.y, inner.y) - (e === 'happy' || e === 'surprised' ? 20 : 12) };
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
  out += pts
    .map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y + p.r * 0.45)}" r="${f(p.r * 0.55)}" fill="${C.hairShade}" opacity="0.7"/>`)
    .join('');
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
  if (e === 'blink')
    return `<path d="M${x - 14} ${y + 1} Q ${x} ${y + 7} ${x + 14} ${y + 1}" fill="none" stroke="${C.eye}" stroke-width="5" stroke-linecap="round"/>${bag}`;
  if (e === 'surprised') {
    // Eyes wide open, for once.
    return `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="12.5" fill="${C.eye}"/><circle cx="${x + 3}" cy="${y - 5}" r="3" fill="#fff"/>
<path d="M${x - 15} ${y - 16} Q ${x} ${y - 25} ${x + 15} ${y - 16}" fill="none" stroke="${C.skinShade}" stroke-width="3.5" stroke-linecap="round"/>${bag}`;
  }
  if (e === 'thinking') {
    // Half-lidded, looking up and aside.
    return `<ellipse cx="${x + 5}" cy="${y - 2}" rx="8.5" ry="8" fill="${C.eye}"/>
<rect x="${x - 16}" y="${y - 18}" width="32" height="11" fill="${C.skin}"/>
<path d="M${x - 16} ${y - 7} L ${x + 16} ${y - 7}" stroke="${C.skinShade}" stroke-width="5" stroke-linecap="round"/>${bag}`;
  }
  if (e === 'happy') {
    const crowsFeet = `<path d="M${x + side * 20} ${y - 2} l ${side * 9} -5 M${x + side * 21} ${y + 5} l ${side * 10} 2" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
    return `<path d="M${x - 14} ${y + 4} Q ${x} ${y - 10} ${x + 14} ${y + 4}" fill="none" stroke="${C.eye}" stroke-width="5.5" stroke-linecap="round"/>${crowsFeet}${bag}`;
  }
  if (e === 'neutral' || e === 'annoyed' || e === 'sad') {
    // A narrow almond under a heavy upper lid (drooping at the outer corners when sad).
    const h = e === 'annoyed' ? 4 : e === 'sad' ? 5 : 6;
    const tilt = e === 'annoyed' ? side * -5 : e === 'sad' ? side * -6 : side * -1;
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
    case 'surprised':
      return `<ellipse cx="256" cy="${y + 6}" rx="13" ry="17" fill="${C.mouth}"${stroke(0.8)}/>`;
    case 'sad':
      return `<path d="M226 ${y + 12} Q 256 ${y - 8} 286 ${y + 12}" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>
<path d="M244 ${y + 15} Q 256 ${y + 20} 268 ${y + 15}" fill="none" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
    case 'thinking':
      return `<path d="M236 ${y + 3} Q 260 ${y + 2} 282 ${y - 6}" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>
<path d="M248 ${y + 14} Q 258 ${y + 16} 266 ${y + 13}" fill="none" stroke="${C.skinShade}" stroke-width="3" stroke-linecap="round"/>`;
    case 'blink':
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

// ---------------------------------------------------------------- parts shared by the other characters
// Same drawing space as Gus: eyes near y 290, mouth near y 370. Only what lies above y 466 (and inside
// the circle) is visible, so clothes are mostly a neckline.

const INK = '#2b1f17';

/** Mirror absolute path data left-to-right about x = 256 (only M, L, C, Q, Z with x y pairs). */
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${f(512 - Number(x))} ${y}`);
/** A shape and its mirror image, both filled and outlined. */
const pair = (d, fill, k = 1, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke(k)}${extra}/><path d="${mirror(d)}" fill="${fill}"${stroke(k)}${extra}/>`;
const line = (d, color, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

/** Brow poses per expression: how far a brow lifts and how far its inner end drops. side 1 = our right. */
const BROW_POSE = {
  neutral: () => ({ lift: 0, drop: 4 }),
  happy: () => ({ lift: 10, drop: -4 }),
  annoyed: () => ({ lift: -6, drop: 16 }),
  smug: (side) => (side === 1 ? { lift: 16, drop: -6 } : { lift: -2, drop: 8 }),
  surprised: () => ({ lift: 18, drop: -4 }),
  sad: () => ({ lift: 0, drop: -12 }),
  thinking: (side) => (side === 1 ? { lift: 12, drop: 0 } : { lift: -3, drop: 10 }),
  blink: () => ({ lift: 0, drop: 4 }),
};

/** A plain brow: a stroke arching from its outer end to its inner end. */
function brow(side, pose, o) {
  const y0 = o.y - pose.lift;
  const outer = [256 + side * (o.dx + o.len / 2), y0 + 4];
  const inner = [256 + side * (o.dx - o.len / 2), y0 + pose.drop];
  const arch = [(outer[0] + inner[0]) / 2, Math.min(outer[1], inner[1]) - (o.arch ?? 10)];
  const d = `M${f(outer[0])} ${f(outer[1])} Q ${f(arch[0])} ${f(arch[1])} ${f(inner[0])} ${f(inner[1])}`;
  return (o.outline ? line(d, LINE, o.w + 4) : '') + line(d, o.color, o.w);
}
const brows = (e, o, pose = BROW_POSE[e]) => brow(-1, pose(-1), o) + brow(1, pose(1), o);

/**
 * One eye. kind 'open': a dark oval with a catch-light, optionally with the upper lid lowered over
 * `lid` of it and tilted (`tilt` > 0 drops the inner end, a scowl); kind 'closed': a smiling arc.
 */
function eye(side, kind, o, opt = {}) {
  const x = 256 + side * o.dx;
  const y = o.y;
  const rx0 = o.rx ?? 8.5;
  const ry0 = o.ry ?? 10.5;
  const lashes = o.lashes
    ? line(
        `M${f(x + side * (rx0 - 2))} ${f(y - ry0 + 3)} l ${side * 8} -6 M${f(x + side * rx0)} ${f(y - ry0 + 8)} l ${side * 9} -2`,
        INK,
        3,
      )
    : '';
  if (kind === 'closed') return line(`M${x - 14} ${y + 3} Q ${x} ${y - 11} ${x + 14} ${y + 3}`, INK, 5.5) + lashes;
  if (kind === 'blink') return line(`M${x - 13} ${y + 1} Q ${x} ${y + 6} ${x + 13} ${y + 1}`, INK, 5) + lashes;
  const [lx, ly] = opt.look ?? [0, 0];
  const rx = opt.wide ? rx0 + 1 : rx0;
  const ry = opt.wide ? ry0 + 2.5 : ry0;
  let s = `<ellipse cx="${x + lx}" cy="${y + ly}" rx="${rx}" ry="${ry}" fill="${INK}"/>`;
  s += `<circle cx="${x + lx + 3}" cy="${y + ly - 4}" r="${opt.gleam ? 3.8 : 2.8}" fill="#fff"/>`;
  if (opt.gleam) s += `<circle cx="${x + lx - 3}" cy="${y + ly + 4}" r="1.6" fill="#fff"/>`;
  const lid = opt.lid ?? 0;
  if (lid > 0) {
    const t = opt.tilt ?? 0;
    const yl = y - ry + 2 * ry * lid;
    const xi = x - side * 15;
    const xo = x + side * 15;
    s += `<path d="M${xi} ${f(yl + t)} L ${xo} ${f(yl - t)} L ${xo} ${y - ry - 10} L ${xi} ${y - ry - 10} Z" fill="${o.skin}"/>`;
    s += line(`M${xi - side * 2} ${f(yl + t)} L ${xo + side * 2} ${f(yl - t)}`, INK, 4.5);
  } else {
    s += line(`M${x - 14} ${y - ry - 3} Q ${x} ${y - ry - 10} ${x + 14} ${y - ry - 3}`, o.crease, 3);
  }
  return s + lashes;
}
const eyes = (o, kind, opt = {}, optRight = opt) => eye(-1, kind, o, opt) + eye(1, kind, o, optRight);

/** Mouths, centered on x = 256 with the corners at height y. */
const mouth = {
  smile: (y, w, depth, color = LINE) =>
    line(`M${256 - w} ${y} Q 256 ${y + depth} ${256 + w} ${y}`, color, 5.5) +
    line(`M${256 - w - 5} ${y - 5} q -3 5 0 10 M${256 + w + 5} ${y - 5} q 3 5 0 10`, 'rgba(120,60,40,0.45)', 3),
  /** An open grin: teeth along the top, a tongue at the bottom. */
  grin: (y, w, h, id, o = {}) => {
    const d = `M${256 - w} ${y} Q 256 ${y + 2 * h} ${256 + w} ${y} Q 256 ${y + h * 0.3} ${256 - w} ${y} Z`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${o.mouth ?? '#6b2a22'}"/>
<g clip-path="url(#${id})"><rect x="${256 - w}" y="${y - 10}" width="${2 * w}" height="${f(h * 0.42 + 10)}" fill="#fffdf8"/>
<ellipse cx="256" cy="${y + h}" rx="${f(w * 0.45)}" ry="${f(h * 0.35)}" fill="#d9707a"/></g>
<path d="${d}" fill="none" stroke="${o.lips ?? LINE}" stroke-width="${o.lips ? 6 : 4.5}" stroke-linejoin="round"/>`;
  },
  /** An open "O" of surprise. */
  o: (y, rx, ry, o = {}) =>
    `<ellipse cx="256" cy="${y}" rx="${rx}" ry="${ry}" fill="${o.mouth ?? '#6b2a22'}" stroke="${o.lips ?? LINE}" stroke-width="${o.lips ? 6 : 4.5}"/>`,
  frown: (y, w, d, color = LINE) => line(`M${256 - w} ${y + d} Q 256 ${y - d} ${256 + w} ${y + d}`, color, 5.5),
  smirk: (y, w, up, color = LINE) =>
    line(`M${256 - w} ${y + 2} Q ${256 + w * 0.2} ${y + 6} ${256 + w} ${y - up}`, color, 5.5) +
    line(`M${256 + w + 5} ${y - up - 5} q 5 6 1 12`, 'rgba(120,60,40,0.45)', 3),
};

const ear = (x, y, rx, ry, skin, shade) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${skin}"${stroke()}/><ellipse cx="${x + Math.sign(x - 256) * 3}" cy="${y}" rx="${f(rx * 0.45)}" ry="${f(ry * 0.52)}" fill="${shade}"/>`;
const blush = (x, y, color) =>
  `<ellipse cx="${256 - x}" cy="${y}" rx="20" ry="12" fill="${color}"/><ellipse cx="${256 + x}" cy="${y}" rx="20" ry="12" fill="${color}"/>`;
/** A four-pointed sparkle. */
const sparkle = (x, y, r) =>
  `<path d="M${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z" fill="#fff"${stroke(0.4)}/>`;
/** A frame drawn as a dark outline with a colored line inside it (glasses, monocle). */
const rim = (d, color, lens = 'rgba(235, 245, 255, 0.22)') =>
  `<path d="${d}" fill="${lens}" stroke="${LINE}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linejoin="round"/>`;
const circlePath = (x, y, r) => `M${x - r} ${y} A ${r} ${r} 0 1 0 ${x + r} ${y} A ${r} ${r} 0 1 0 ${x - r} ${y} Z`;

/** A yellow pencil from (x, y), eraser end first, pointing `angle` degrees, `len` long. */
function pencil(x, y, angle, len) {
  const body = `M0 -6 L ${len - 18} -6 L ${len} 0 L ${len - 18} 6 L 0 6 Z`;
  return `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="${body}" fill="#ecc99c"/>
<rect x="0" y="-6" width="${len - 18}" height="12" fill="#f2c230"/><rect x="0" y="-6" width="12" height="12" fill="#f08fa0"/><rect x="12" y="-6" width="8" height="12" fill="#c9c9c9"/>
<path d="M${len - 6} -2 L ${len} 0 L ${len - 6} 2 Z" fill="#3a3a3a"/>${line(`M20 0 L ${len - 18} 0`, '#d9a514', 2)}
<path d="${body}" fill="none"${stroke(0.7)}/></g>`;
}

/** Lettering outlined from Fira Sans Condensed Bold (OFL-1.1), centered on (x, y), `height` tall in capitals. */
const FONT = (() => {
  const bytes = readFileSync(join(root, 'assets/fonts/fira-sans-condensed/FiraSansCondensed-Bold.ttf'));
  return opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
})();
function lettering(text, x, y, height, fill) {
  const capH = -FONT.charToGlyph('E').getPath(0, 0, FONT.unitsPerEm).getBoundingBox().y1;
  const size = (height * FONT.unitsPerEm) / capH;
  const b = FONT.getPath(text, 0, 0, size).getBoundingBox();
  const path = FONT.getPath(text, x - (b.x1 + b.x2) / 2, y - (b.y1 + b.y2) / 2, size);
  for (const c of path.commands)
    for (const k of ['x', 'y', 'x1', 'y1', 'x2', 'y2']) if (c[k] !== undefined && Math.abs(c[k]) < 1e-9) c[k] = 0;
  const d = path.toPathData(2);
  if (/NaN|Infinity/.test(d)) throw new Error(`bad path data for ${text}`);
  return `<path d="${d}" fill="${fill}"/>`;
}

// ---------------------------------------------------------------- Dot
// Petite, late 70s: silver hair in a neat bun, pearl earrings, a lavender cardigan, reading glasses on
// a beaded chain, worn low. Default expression: an angelic smile with a gleam in the eye.

const DOT = {
  bg: ['#f1e6f3', '#a68ab5'],
  skin: '#f5d2bd',
  skinShade: '#e0ae96',
  blush: 'rgba(232, 120, 130, 0.32)',
  hair: '#e6e3ea',
  hairShade: '#bdb7c6',
  cardigan: '#b79ad0',
  cardiganShade: '#9a7cb6',
  blouse: '#fbf8f2',
  pearl: '#fbf8f0',
  frames: '#8a5a9c',
};

function dot(e) {
  const C = DOT;
  const eo = { dx: 38, y: 292, rx: 8, ry: 10, skin: C.skin, crease: C.skinShade, lashes: true };
  const bo = { dx: 38, len: 34, y: 266, arch: 8, w: 6, color: '#a7a1ad' };
  const neck = `<path d="M230 370 L 230 440 L 282 440 L 282 370 Z" fill="${C.skin}"${stroke()}/><path d="M230 392 Q 256 414 282 392 L 282 410 Q 256 430 230 410 Z" fill="${C.skinShade}"/>`;
  const body = `<path d="M92 512 C100 452 168 428 222 424 L 290 424 C344 428 412 452 420 512 Z" fill="${C.blouse}"${stroke()}/>
${pair('M92 512 C100 452 168 428 222 424 L 240 466 L 244 512 Z', C.cardigan)}
<path d="M92 512 C98 476 124 456 150 446 L 160 512 Z ${mirror('M92 512 C98 476 124 456 150 446 L 160 512 Z')}" fill="${C.cardiganShade}" opacity="0.8"/>
${pair('M256 434 C246 420 230 416 222 422 C214 436 222 454 240 456 C252 456 258 446 256 434 Z', C.blouse, 0.8)}
<ellipse cx="256" cy="452" rx="9" ry="11" fill="${C.pearl}"${stroke(0.6)}/>`;
  const hairBack = `<circle cx="256" cy="150" r="40" fill="${C.hair}"${stroke()}/>
${line('M232 142 Q 256 122 280 146 M238 162 Q 258 150 276 164', C.hairShade, 3.5)}
<ellipse cx="256" cy="238" rx="100" ry="78" fill="${C.hair}"${stroke()}/>`;
  const ears = ear(170, 302, 15, 23, C.skin, C.skinShade) + ear(342, 302, 15, 23, C.skin, C.skinShade);
  const head = `<path d="M172 266 C172 200 210 172 256 172 C302 172 340 200 340 266 C340 342 302 402 256 402 C210 402 172 342 172 266 Z" fill="${C.skin}"${stroke()}/>
<path d="M174 300 C176 344 200 384 236 398 C206 384 186 350 182 300 Z" fill="${C.skinShade}" opacity="0.5"/>`;
  const pearls = [170, 342]
    .map((x) => `<circle cx="${x}" cy="328" r="8" fill="${C.pearl}"${stroke(0.6)}/><circle cx="${x - 2}" cy="325" r="2.5" fill="#fff"/>`)
    .join('');
  const hairFront = `<path d="M166 268 C156 206 198 166 256 166 C314 166 356 206 346 268 C338 238 320 218 298 210 C280 222 244 224 224 212 C202 218 178 238 166 268 Z" fill="${C.hair}"${stroke()}/>
${line('M196 206 Q 222 192 250 200 M266 194 Q 296 190 322 206 M184 232 Q 196 216 214 214', C.hairShade, 3.5)}`;
  const face = blush(50, 338, C.blush) + line('M254 302 Q 246 322 252 330 Q 258 334 266 328', LINE, 4);
  const lines = line('M216 300 l -8 3 M296 300 l 8 3', C.skinShade, 2.5);
  // Half-moon reading glasses low on the nose, on a chain of gold and lavender beads.
  const lens = (x) => `M${x - 24} 310 L ${x + 24} 310 Q ${x + 24} 334 ${x} 334 Q ${x - 24} 334 ${x - 24} 310 Z`;
  const beads = [-1, 1]
    .map((sd) => {
      let out = '';
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const x = (1 - t) ** 2 * (256 + sd * 60) + 2 * (1 - t) * t * (256 + sd * 70) + t ** 2 * (256 + sd * 24);
        const y = (1 - t) ** 2 * 314 + 2 * (1 - t) * t * 384 + t ** 2 * 428;
        out += `<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="${i % 2 ? '#d9a82b' : C.cardiganShade}" stroke="${LINE}" stroke-width="1.2"/>`;
      }
      return out;
    })
    .join('');
  const glasses = `${rim(lens(220), C.frames)}${rim(lens(292), C.frames)}${line('M244 312 Q 256 304 268 312', C.frames, 4)}${beads}`;
  const ex = {
    neutral: () => eyes(eo, 'open', { gleam: true }) + sparkle(326, 268, 9) + mouth.smile(360, 22, 14),
    happy: () => eyes(eo, 'closed') + mouth.grin(356, 26, 20, 'm'),
    annoyed: () =>
      eyes(eo, 'open', { lid: 0.42, tilt: 3 }) + mouth.frown(366, 14, 4) + line('M250 376 l 0 4 M262 376 l 0 4', C.skinShade, 2.5),
    smug: () => eyes(eo, 'open', { lid: 0.5, look: [5, 1] }) + mouth.smirk(362, 22, 9),
    surprised: () => eyes(eo, 'open', { wide: true }) + mouth.o(368, 9, 12),
    sad: () => eyes(eo, 'open', { lid: 0.3, tilt: -3, look: [0, 2] }) + mouth.frown(366, 16, 5),
    thinking: () => eyes(eo, 'open', { look: [5, -5] }) + line('M244 366 Q 258 362 270 368', LINE, 5),
    blink: () => eyes(eo, 'blink') + mouth.smile(360, 22, 14),
  }[e]();
  const pose = e === 'neutral' || e === 'blink' ? () => ({ lift: 6, drop: -2 }) : BROW_POSE[e];
  return frame(C.bg, [neck, body, hairBack, ears, head, pearls, hairFront, face, lines, ex, brows(e, bo, pose), glasses].join('\n'));
}

// ---------------------------------------------------------------- Chad ("Coach")
// Athletic, early 30s: perfect teeth, a headband and wristbands, a neon zip-up. Default expression: a
// huge grin and a double thumbs up.

const CHAD = {
  bg: ['#fff1dc', '#ec9340'],
  skin: '#e9b38a',
  skinShade: '#c98e66',
  hair: '#b8833f',
  hairShade: '#8f6128',
  band: '#a6e22e',
  jacket: '#ff7a1f',
  jacketShade: '#dd5c0c',
  tee: '#2b3a55',
  zip: '#d6d6d6',
};

function chad(e) {
  const C = CHAD;
  const eo = { dx: 42, y: 294, rx: 9, ry: 11, skin: C.skin, crease: C.skinShade };
  const bo = { dx: 42, len: 42, y: 266, arch: 9, w: 9, color: '#6e4718' };
  const neck = `<path d="M214 372 L 214 440 L 298 440 L 298 372 Z" fill="${C.skin}"${stroke()}/><path d="M214 392 Q 256 420 298 392 L 298 412 Q 256 440 214 412 Z" fill="${C.skinShade}"/>`;
  const body = `<path d="M60 512 C70 444 150 420 210 414 L 302 414 C362 420 442 444 452 512 Z" fill="${C.jacket}"${stroke()}/>
<path d="M60 512 C66 474 96 452 128 440 L 146 512 Z ${mirror('M60 512 C66 474 96 452 128 440 L 146 512 Z')}" fill="${C.jacketShade}" opacity="0.8"/>
${line('M112 452 C150 432 184 422 208 420', '#fff', 6)}${line(mirror('M112 452 C150 432 184 422 208 420'), '#fff', 6)}
<path d="M214 416 Q 256 446 298 416 Z" fill="${C.tee}"/>
<path d="M204 420 C204 400 212 388 220 382 C236 394 276 394 292 382 C300 388 308 400 308 420 C292 410 220 410 204 420 Z" fill="${C.jacket}"${stroke()}/>
${line('M256 424 L 256 512', C.zip, 4)}<rect x="250" y="430" width="12" height="20" rx="3" fill="${C.zip}"${stroke(0.6)}/>`;
  const ears = ear(158, 296, 18, 28, C.skin, C.skinShade) + ear(354, 296, 18, 28, C.skin, C.skinShade);
  const head = `<path d="M158 240 C158 172 204 146 256 146 C308 146 354 172 354 240 L 352 320 C350 370 318 410 256 412 C194 410 162 370 160 320 Z" fill="${C.skin}"${stroke()}/>
<path d="M162 322 C166 366 196 398 236 408 C204 394 176 362 172 322 Z" fill="${C.skinShade}" opacity="0.5"/>
${line('M256 398 L 256 406', C.skinShade, 3)}`;
  const hair = `<path d="M158 250 C150 196 168 160 200 146 L 204 120 L 228 138 L 244 108 L 264 134 L 286 110 L 296 140 L 322 126 L 322 156 C348 172 362 206 354 250 C346 226 330 214 312 210 C278 202 234 202 200 210 C182 214 166 226 158 250 Z" fill="${C.hair}"${stroke()}/>
${line('M214 150 L 222 128 M262 140 L 270 120 M300 152 L 308 136', C.hairShade, 3)}
<path d="M154 222 C196 200 316 200 358 222 L 356 248 C316 226 196 226 156 248 Z" fill="${C.band}"${stroke()}/>
${line('M156 236 C196 213 316 213 357 236', '#f7fff0', 4)}`;
  const nose = line('M256 300 L 249 332 Q 256 340 266 334', LINE, 4.5);
  /** A fist with the thumb up, a wristband, and a sleeve running down out of view. */
  const thumb = (x) => `<path d="M${x - 26} 446 L ${x - 34} 512 L ${x + 34} 512 L ${x + 26} 446 Z" fill="${C.jacket}"${stroke()}/>
<rect x="${x - 23}" y="424" width="46" height="20" rx="6" fill="${C.band}"${stroke()}/>
<rect x="${x - 8}" y="350" width="17" height="48" rx="8.5" fill="${C.skin}"${stroke()}/>
<rect x="${x - 25}" y="384" width="50" height="44" rx="15" fill="${C.skin}"${stroke()}/>
${line(`M${x - 18} 398 L ${x + 14} 398 M${x - 18} 410 L ${x + 14} 410`, C.skinShade, 3)}`;
  const thumbs = thumb(140) + thumb(372);
  const ex = {
    neutral: () => eyes(eo, 'open') + mouth.grin(358, 48, 36, 'm') + sparkle(304, 354, 10),
    happy: () => eyes(eo, 'closed') + mouth.grin(354, 52, 44, 'm') + sparkle(308, 350, 11) + sparkle(200, 340, 7),
    annoyed: () =>
      eyes(eo, 'open', { lid: 0.22, tilt: -3 }) +
      `<path d="M218 364 Q 256 356 294 364 L 290 388 Q 256 396 222 388 Z" fill="#fffdf8"${stroke(0.9)}/>` +
      line('M220 376 Q 256 378 292 376 M238 362 L 238 392 M256 360 L 256 394 M274 362 L 274 392', '#b9b2a8', 2.5),
    smug: () => eye(-1, 'closed', eo) + eye(1, 'open', eo) + mouth.smirk(368, 34, 12),
    surprised: () => eyes(eo, 'open', { wide: true }) + mouth.o(374, 16, 20),
    sad: () => eyes(eo, 'open', { lid: 0.3, tilt: -3, look: [0, 2] }) + mouth.frown(372, 22, 7),
    thinking: () => eyes(eo, 'open', { look: [5, -5] }) + line('M236 372 Q 260 372 282 364', LINE, 5.5),
    blink: () => eyes(eo, 'blink') + mouth.grin(358, 48, 36, 'm') + sparkle(304, 354, 10),
  }[e]();
  const pose = e === 'annoyed' ? () => ({ lift: 4, drop: 14 }) : BROW_POSE[e];
  const withThumbs = e === 'neutral' || e === 'happy' || e === 'blink';
  return frame(C.bg, [neck, body, ears, head, hair, nose, ex, brows(e, bo, pose), withThumbs ? thumbs : ''].join('\n'));
}

// ---------------------------------------------------------------- Marguerite ("The Professor")
// Mid 50s: wild curly auburn hair streaked with gray, glasses on her nose and a second pair forgotten
// on top of her head, a pencil stuck in her hair, a tweed blazer with chalk dust on it. Default
// expression: thoughtful, slightly distracted.

const MARG = {
  bg: ['#dcefef', '#5c9ba6'],
  skin: '#f3cfb3',
  skinShade: '#dcaa8c',
  blush: 'rgba(225, 120, 110, 0.22)',
  hair: '#b4532c',
  hairShade: '#8c3c1c',
  gray: '#c9b8ad',
  blazer: '#8c7a55',
  blazerShade: '#6e5e3e',
  fleck: '#b3a179',
  blouse: '#f4ecd8',
  frames: '#6a4326',
  frames2: '#b8322f',
};

function marguerite(e) {
  const C = MARG;
  const eo = { dx: 40, y: 294, rx: 8, ry: 10, skin: C.skin, crease: C.skinShade, lashes: true };
  const bo = { dx: 40, len: 36, y: 262, arch: 9, w: 6, color: '#7a3a1e' };
  const neck = `<path d="M228 372 L 228 436 L 284 436 L 284 372 Z" fill="${C.skin}"${stroke()}/><path d="M228 392 Q 256 414 284 392 L 284 410 Q 256 432 228 410 Z" fill="${C.skinShade}"/>`;
  const flecks = [
    [120, 470],
    [150, 454],
    [178, 444],
    [136, 492],
    [168, 476],
    [198, 462],
  ]
    .flatMap(([x, y]) => [`M${x} ${y} l 6 -2`, mirror(`M${x} ${y} L ${x + 6} ${y - 2}`)])
    .join(' ');
  const body = `<path d="M74 512 C84 450 156 426 210 420 L 302 420 C356 426 428 450 438 512 Z" fill="${C.blouse}"${stroke()}/>
${pair('M74 512 C84 450 156 426 210 420 L 244 512 Z', C.blazer)}
${pair('M210 420 L 244 494 L 204 454 L 214 440 Z', C.blazerShade, 0.7)}
${line(flecks, C.fleck, 3)}
<ellipse cx="148" cy="448" rx="15" ry="7" fill="rgba(255,255,255,0.75)"/><ellipse cx="172" cy="440" rx="9" ry="5" fill="rgba(255,255,255,0.65)"/><ellipse cx="132" cy="460" rx="8" ry="4" fill="rgba(255,255,255,0.6)"/>`;
  // A cloud of curls: outlined circles around the head, a few of them gray.
  const curls = [];
  for (let i = 0; i <= 16; i++) {
    const a = ((-40 + (260 * i) / 16) * Math.PI) / 180;
    curls.push({ x: 256 + 106 * Math.cos(a), y: 248 - 100 * Math.sin(a), r: 28 + ((i * 7) % 3) * 4, gray: i === 5 || i === 12 });
  }
  curls.push({ x: 344, y: 340, r: 26 }, { x: 168, y: 340, r: 26 }, { x: 336, y: 374, r: 22 }, { x: 176, y: 374, r: 22 });
  const curl = (c) => `<circle cx="${f(c.x)}" cy="${f(c.y)}" r="${c.r}" fill="${c.gray ? C.gray : C.hair}"/>`;
  const swirl = (c) =>
    line(
      `M${f(c.x - c.r * 0.4)} ${f(c.y + c.r * 0.1)} q ${f(c.r * 0.3)} ${f(-c.r * 0.5)} ${f(c.r * 0.6)} ${f(-c.r * 0.1)}`,
      c.gray ? '#a8a09a' : C.hairShade,
      3,
    );
  const cloud =
    curls.map((c) => `<circle cx="${f(c.x)}" cy="${f(c.y)}" r="${c.r + 4}" fill="${LINE}"/>`).join('') +
    `<ellipse cx="256" cy="250" rx="92" ry="90" fill="${C.hair}"/>` +
    curls.map(curl).join('') +
    curls
      .filter((_, i) => i % 2 === 0)
      .map(swirl)
      .join('');
  const stuck = `${pencil(150, 100, 38, 96)}<circle cx="222" cy="152" r="32" fill="${LINE}"/><circle cx="222" cy="152" r="28" fill="${C.hair}"/>${swirl({ x: 222, y: 152, r: 28 })}`;
  const head = `<path d="M174 262 C174 194 212 164 256 164 C300 164 338 194 338 262 C338 338 302 402 256 402 C210 402 174 338 174 262 Z" fill="${C.skin}"${stroke()}/>
<path d="M176 300 C178 344 202 384 238 398 C208 384 188 350 184 300 Z" fill="${C.skinShade}" opacity="0.5"/>`;
  const bangs = [
    { x: 196, y: 198, r: 26 },
    { x: 228, y: 184, r: 26 },
    { x: 262, y: 180, r: 27 },
    { x: 296, y: 186, r: 26 },
    { x: 324, y: 204, r: 24 },
  ];
  const fringe =
    bangs.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r + 4}" fill="${LINE}"/>`).join('') +
    bangs.map(curl).join('') +
    bangs.map(swirl).join('');
  const topGlasses = `<g transform="rotate(-8 256 146)">${rim(circlePath(232, 146, 17), C.frames2)}${rim(circlePath(280, 146, 17), C.frames2)}${line('M249 144 Q 256 138 263 144', C.frames2, 4)}</g>`;
  const face = blush(52, 340, C.blush) + line('M256 304 Q 248 326 252 332 Q 258 336 264 330', LINE, 4);
  const glasses = `${rim(circlePath(216, 294, 23), C.frames)}${rim(circlePath(296, 294, 23), C.frames)}${line('M239 290 Q 256 282 273 290', C.frames, 4.5)}${line('M193 290 L 176 284 M319 290 L 336 284', C.frames, 4)}`;
  const ex = {
    neutral: () =>
      eyes(eo, 'open', { look: [4, -4] }) + line('M244 370 Q 258 364 272 370', LINE, 5) + line('M256 380 q 5 2 10 0', C.skinShade, 3),
    happy: () => eyes(eo, 'closed') + mouth.grin(362, 30, 26, 'm'),
    annoyed: () => eyes(eo, 'open', { lid: 0.38, tilt: 3 }) + mouth.frown(368, 20, 6),
    smug: () => eyes(eo, 'open', { lid: 0.5, look: [5, 1] }) + mouth.smirk(366, 22, 9),
    surprised: () => eyes(eo, 'open', { wide: true }) + mouth.o(372, 10, 13),
    sad: () => eyes(eo, 'open', { lid: 0.3, tilt: -3, look: [0, 2] }) + mouth.frown(370, 18, 6),
    thinking: () => eyes(eo, 'open', { look: [6, -6] }) + mouth.o(370, 5, 6),
    blink: () => eyes(eo, 'blink') + line('M244 370 Q 258 364 272 370', LINE, 5) + line('M256 380 q 5 2 10 0', C.skinShade, 3),
  }[e]();
  const pose = e === 'neutral' || e === 'blink' ? (side) => (side === 1 ? { lift: 8, drop: -2 } : { lift: 0, drop: 4 }) : BROW_POSE[e];
  return frame(C.bg, [neck, body, cloud, stuck, head, face, fringe, topGlasses, ex, brows(e, bo, pose), glasses].join('\n'));
}

// ---------------------------------------------------------------- Bernie
// Mid 40s: big teased red hair, cat-eye glasses, a pink diner uniform with a name tag reading BERNIE,
// a pencil behind her ear, chewing gum. Default expression: a wide friendly grin.

const BERNIE = {
  bg: ['#fde6ee', '#df7d9e'],
  skin: '#f7d0b4',
  skinShade: '#e2a98a',
  blush: 'rgba(235, 110, 120, 0.3)',
  freckle: '#c98a64',
  hair: '#d4462b',
  hairShade: '#a8331d',
  frames: '#1d9a94',
  lips: '#d23c5a',
  dress: '#f590b4',
  dressShade: '#d96f95',
  white: '#ffffff',
  gum: 'rgba(255, 143, 200, 0.92)',
};

function bernie(e) {
  const C = BERNIE;
  const eo = { dx: 42, y: 292, rx: 8.5, ry: 10.5, skin: C.skin, crease: C.skinShade, lashes: true };
  const bo = { dx: 42, len: 36, y: 260, arch: 14, w: 5, color: '#8f2a18' };
  const neck = `<path d="M228 372 L 228 440 L 284 440 L 284 372 Z" fill="${C.skin}"${stroke()}/><path d="M228 392 Q 256 414 284 392 L 284 410 Q 256 432 228 410 Z" fill="${C.skinShade}"/>`;
  const body = `<path d="M78 512 C88 450 156 426 210 420 L 302 420 C356 426 424 450 434 512 Z" fill="${C.dress}"${stroke()}/>
<path d="M78 512 C84 474 112 454 142 444 L 156 512 Z ${mirror('M78 512 C84 474 112 454 142 444 L 156 512 Z')}" fill="${C.dressShade}" opacity="0.8"/>
<path d="M212 420 L 256 452 L 300 420 Z" fill="${C.skin}"${stroke(0.8)}/>
${pair('M210 418 L 256 452 L 236 446 L 206 432 Z', C.white, 0.8)}
<rect x="286" y="428" width="50" height="20" rx="4" fill="${C.white}"${stroke(0.7)}/>${lettering('BERNIE', 311, 438, 9, '#7a2230')}`;
  const puffs = [
    [256, 132, 66],
    [194, 156, 54],
    [318, 156, 54],
    [166, 214, 44],
    [346, 214, 44],
    [158, 270, 34],
    [354, 270, 34],
    [256, 190, 70],
  ];
  const hairBack =
    puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${LINE}"/>`).join('') +
    puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.hair}"/>`).join('') +
    line('M206 110 Q 236 92 270 98 M150 196 Q 160 168 186 150 M362 196 Q 352 168 326 150 M228 140 Q 262 124 300 134', C.hairShade, 4);
  const behindEar = pencil(404, 318, 195, 72);
  const ears = ear(168, 302, 15, 23, C.skin, C.skinShade) + ear(344, 302, 15, 23, C.skin, C.skinShade);
  const head = `<path d="M168 268 C168 198 208 170 256 170 C304 170 344 198 344 268 C344 344 304 404 256 404 C208 404 168 344 168 268 Z" fill="${C.skin}"${stroke()}/>
<path d="M170 300 C172 344 198 386 236 400 C204 386 182 350 178 300 Z" fill="${C.skinShade}" opacity="0.5"/>`;
  // Filled to blend into the puffs above it; only the edge along the forehead is inked.
  const fringe = `<path d="M166 270 C158 208 200 166 258 166 C314 166 354 204 348 262 C336 230 312 212 284 210 C248 210 214 222 194 246 C184 250 172 258 166 270 Z" fill="${C.hair}"/>
${line('M348 262 C336 230 312 212 284 210 C248 210 214 222 194 246 C184 250 172 258 166 270', LINE, LW)}
${line('M196 226 Q 236 196 300 198 M214 186 Q 262 172 316 190', C.hairShade, 3.5)}`;
  const freckles = [
    [-60, 322],
    [-48, 330],
    [-66, 334],
    [-52, 316],
    [60, 322],
    [48, 330],
    [66, 334],
    [52, 316],
  ]
    .map(([dx, y]) => `<circle cx="${256 + dx}" cy="${y}" r="2" fill="${C.freckle}"/>`)
    .join('');
  const face = blush(56, 340, C.blush) + freckles + line('M256 302 Q 248 324 252 330 Q 258 334 266 328', LINE, 4);
  const catEye = (side) => {
    const x = 256 + side * 42;
    const p = (dx, dy) => `${f(x + side * dx)} ${f(292 + dy)}`;
    return rim(
      `M${p(-22, -10)} Q ${p(4, -18)} ${p(34, -24)} Q ${p(30, 6)} ${p(18, 14)} Q ${p(0, 22)} ${p(-16, 14)} Q ${p(-26, 4)} ${p(-22, -10)} Z`,
      C.frames,
    );
  };
  const glasses = catEye(-1) + catEye(1) + line('M234 286 Q 256 278 278 286', C.frames, 4.5);
  const lip = { lips: C.lips, mouth: '#7a2230' };
  const ex = {
    neutral: () => eyes(eo, 'open') + mouth.grin(358, 40, 30, 'm', lip),
    happy: () => eyes(eo, 'closed') + mouth.grin(354, 44, 42, 'm', lip),
    annoyed: () => eyes(eo, 'open', { lid: 0.42, tilt: 3 }) + line('M230 374 Q 256 370 284 364', C.lips, 6),
    smug: () =>
      eyes(eo, 'open', { lid: 0.48, look: [4, 0] }) +
      `<circle cx="270" cy="380" r="36" fill="${C.gum}"${stroke(0.8)}/>` +
      line('M252 362 q 8 -8 18 -6', 'rgba(255,255,255,0.85)', 4),
    surprised: () => eyes(eo, 'open', { wide: true }) + mouth.o(372, 12, 16, lip),
    sad: () => eyes(eo, 'open', { lid: 0.3, tilt: -3, look: [0, 2] }) + mouth.frown(370, 20, 6, C.lips),
    thinking: () => eyes(eo, 'open', { look: [5, -5] }) + line('M240 370 Q 258 364 276 368', C.lips, 6),
    blink: () => eyes(eo, 'blink') + mouth.grin(358, 40, 30, 'm', lip),
  }[e]();
  return frame(C.bg, [neck, body, hairBack, behindEar, ears, head, fringe, face, ex, brows(e, bo), glasses].join('\n'));
}

// ---------------------------------------------------------------- Reginald ("Reggie")
// Tall and thin, late 50s: a carefully waxed mustache, a monocle, a burgundy velvet smoking jacket, a
// silk ascot, his nose slightly in the air. Default expression: mild disdain.

const REG = {
  bg: ['#ebe3f2', '#7a62a6'],
  skin: '#f2d4bf',
  skinShade: '#d9ae94',
  hair: '#4b3b31',
  hairShade: '#33271f',
  gray: '#b8b1aa',
  stache: '#3e2f26',
  jacket: '#7c1f35',
  jacketShade: '#5c1526',
  lapel: '#4f0f1e',
  ascot: '#d9a82b',
  ascotDot: '#9a6a14',
  shirt: '#fbf8f2',
  gold: '#d4a53c',
};

function reginald(e) {
  const C = REG;
  const eo = { dx: 38, y: 286, rx: 7.5, ry: 9.5, skin: C.skin, crease: C.skinShade };
  const bo = { dx: 38, len: 34, y: 258, arch: 14, w: 5, color: '#4a3e36' };
  const neck = `<path d="M232 380 L 232 440 L 280 440 L 280 380 Z" fill="${C.skin}"${stroke()}/>`;
  const body = `<path d="M90 512 C100 452 166 428 214 422 L 298 422 C346 428 412 452 422 512 Z" fill="${C.jacket}"${stroke()}/>
<path d="M90 512 C96 476 124 456 152 446 L 166 512 Z ${mirror('M90 512 C96 476 124 456 152 446 L 166 512 Z')}" fill="${C.jacketShade}" opacity="0.8"/>
<path d="M214 420 L 256 470 L 298 420 Z" fill="${C.shirt}"${stroke(0.8)}/>
${pair('M206 420 C218 452 236 480 246 512 L 214 512 C204 480 190 450 176 434 Z', C.lapel, 0.8)}
${line('M196 442 C208 462 220 484 228 508', 'rgba(255,255,255,0.18)', 4)}${line(mirror('M196 442 C208 462 220 484 228 508'), 'rgba(255,255,255,0.18)', 4)}
${pair('M224 410 L 252 436 L 230 448 Z', C.shirt, 0.8)}
<path d="M236 430 C222 452 232 470 256 472 C280 470 290 452 276 430 Z" fill="${C.ascot}"${stroke(0.8)}/>
${[
  [248, 446],
  [264, 452],
  [252, 462],
  [270, 438],
  [240, 456],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${C.ascotDot}"/>`)
  .join('')}
<ellipse cx="256" cy="428" rx="22" ry="14" fill="${C.ascot}"${stroke(0.8)}/>${line('M244 424 Q 256 432 268 424', C.ascotDot, 2.5)}`;
  const ears = ear(178, 292, 15, 30, C.skin, C.skinShade) + ear(334, 292, 15, 30, C.skin, C.skinShade);
  const head = `<path d="M180 244 C180 172 214 138 256 138 C298 138 332 172 332 244 C334 312 324 368 304 396 C290 416 274 426 256 426 C238 426 222 416 208 396 C188 368 178 312 180 244 Z" fill="${C.skin}"${stroke()}/>
<path d="M184 300 C186 350 204 392 236 414 C210 392 194 352 192 300 Z" fill="${C.skinShade}" opacity="0.5"/>`;
  const hair = `<path d="M176 258 C168 186 202 134 256 132 C310 134 344 186 336 258 C332 236 326 220 316 208 C302 196 284 192 268 196 C262 198 258 204 256 212 C254 204 250 198 244 196 C228 192 210 196 196 208 C186 220 180 236 176 258 Z" fill="${C.hair}"${stroke()}/>
${line('M256 206 C252 180 232 160 206 156 M256 206 C262 180 282 160 308 156 M244 196 C236 170 216 150 194 150 M268 196 C276 170 296 150 318 150 M256 180 C256 160 250 146 240 138 M256 180 C258 160 264 146 274 138', C.hairShade, 3)}
${pair('M176 254 C176 230 182 216 192 210 C188 228 186 244 188 262 Z', C.gray, 0.6)}`;
  // A long nose, seen a little from below (nostrils showing): his nose is in the air.
  const nose = `<path d="M252 288 C250 310 242 328 236 340 C240 350 252 352 258 348 C264 352 274 350 278 342 C270 330 262 310 260 288" fill="${C.skin}"${stroke(0.8)}/>
<ellipse cx="248" cy="344" rx="4" ry="2.5" fill="#8a4a3a"/><ellipse cx="266" cy="344" rx="4" ry="2.5" fill="#8a4a3a"/>`;
  const stache = pair(
    'M256 356 C238 350 216 354 206 366 C200 372 192 370 192 362 C192 354 200 352 204 358 C212 366 236 366 256 368 Z',
    C.stache,
    0.6,
  );
  const monocle =
    e === 'surprised'
      ? `${line('M330 444 C344 420 346 400 336 386', C.gold, 3, ' stroke-dasharray="5 3"')}${rim(circlePath(330, 410, 19), C.gold)}`
      : `${line('M308 302 C330 360 344 400 334 446', C.gold, 3, ' stroke-dasharray="5 3"')}${rim(circlePath(294, 286, 21), C.gold)}${line('M284 274 q 6 -5 14 -3', 'rgba(255,255,255,0.9)', 3)}`;
  const ex = {
    neutral: () => eyes(eo, 'open', { lid: 0.5, look: [0, 3] }) + line('M242 384 Q 256 381 272 388', LINE, 5),
    happy: () => eyes(eo, 'closed') + mouth.smile(382, 20, 9),
    annoyed: () => eyes(eo, 'open', { lid: 0.45, tilt: 4 }) + mouth.frown(386, 18, 6),
    smug: () => eyes(eo, 'open', { lid: 0.55, look: [3, 2] }) + mouth.smirk(384, 20, 8),
    surprised: () => eyes(eo, 'open', { wide: true }) + mouth.o(392, 9, 12),
    sad: () => eyes(eo, 'open', { lid: 0.45, tilt: -3, look: [0, 2] }) + mouth.frown(386, 16, 5),
    thinking: () => eyes(eo, 'open', { lid: 0.3, look: [4, -4] }) + line('M244 386 Q 258 384 272 380', LINE, 5),
    blink: () => eyes(eo, 'blink') + line('M242 384 Q 256 381 272 388', LINE, 5),
  }[e]();
  const pose = {
    neutral: () => ({ lift: 8, drop: 0 }),
    blink: () => ({ lift: 8, drop: 0 }),
    happy: () => ({ lift: 12, drop: -2 }),
    annoyed: BROW_POSE.annoyed,
    smug: (side) => (side === 1 ? { lift: 24, drop: -6 } : { lift: 2, drop: 6 }),
    surprised: () => ({ lift: 24, drop: -4 }),
    sad: BROW_POSE.sad,
    thinking: BROW_POSE.thinking,
  }[e];
  return frame(C.bg, [neck, body, ears, head, hair, ex, brows(e, bo, pose), nose, stache, monocle].join('\n'));
}

/** Characters with portrait art. A character missing here keeps the placeholder circle (spec 12 §4). */
const PORTRAITS = { gus, dot, chad, marguerite, bernie, reginald };

for (const [id, draw] of Object.entries(PORTRAITS)) {
  const dir = join(outDir, id);
  mkdirSync(dir, { recursive: true });
  for (const e of EXPRESSIONS) writeFileSync(join(dir, `${e}.svg`), draw(e));
}
console.log(`wrote ${Object.keys(PORTRAITS).length * EXPRESSIONS.length} portraits to ${outDir}`);
