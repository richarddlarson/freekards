/**
 * Suit fireworks: the win celebration (spec 20 §8.5, D-107). The table dims; rockets rise from the
 * bottom edge and burst into sparks, every other one in the shape of a heart, diamond, spade, or club,
 * and a few suit symbols tumble out of each burst. A tap or key (Space, Enter, Esc) skips to the end.
 * Drawn on a canvas over the table, under dialogs.
 */

export interface FireworksOptions {
  /** The table root; the dimmer, canvas, and tap catcher go in here. */
  root: HTMLElement;
  /** Stage size in stage units, and the stage's CSS scale. */
  width: number;
  height: number;
  scale: number;
  /** False once the table has closed: the show stops at once. */
  alive(): boolean;
}

/** Spec 20 §8.5 values. */
export const FIREWORKS = {
  /** Seconds during which rockets are launched; the last bursts fade after. */
  show: 5.5,
  /** Gravity, stage units/s². Rockets feel half of it, sparks a twelfth. */
  gravity: 2400,
  sparks: 70,
  shapedSparks: 90,
  symbols: 10,
};

const SUITS = [
  { glyph: '♥', colors: ['#ff4d5e', '#ff8a8a', '#ffd1d1'] },
  { glyph: '♦', colors: ['#ffb02e', '#ffd36e', '#fff1c4'] },
  { glyph: '♠', colors: ['#e8f0ff', '#a9c4ff', '#ffffff'] },
  { glyph: '♣', colors: ['#8affc1', '#d4ffe8', '#ffffff'] },
] as const;
type Suit = (typeof SUITS)[number];

/** A point on a suit's outline for t in [0, 1), about one unit across, y down. */
export function suitOutline(glyph: string, t: number): [number, number] {
  const a = t * Math.PI * 2;
  const heart = (): [number, number] => [
    16 * Math.sin(a) ** 3,
    13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a),
  ];
  switch (glyph) {
    case '♥': {
      const [x, y] = heart();
      return [x / 17, -y / 17];
    }
    case '♦': {
      // |x| / 0.75 + |y| = 1
      const s = 1 / (Math.abs(Math.cos(a)) / 0.75 + Math.abs(Math.sin(a)));
      return [Math.cos(a) * s, Math.sin(a) * s];
    }
    case '♠': {
      // A heart turned upside down.
      const [x, y] = heart();
      return [x / 17, y / 17 - 0.1];
    }
    default: {
      // Three round lobes.
      const lobe = Math.min(2, Math.floor(t * 3));
      const u = (t * 3 - lobe) * Math.PI * 2;
      const [cx, cy] = (
        [
          [0, -0.45],
          [-0.45, 0.2],
          [0.45, 0.2],
        ] as const
      )[lobe]!;
      return [cx + 0.42 * Math.cos(u), cy + 0.42 * Math.sin(u)];
    }
  }
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function fadeOut(el: HTMLElement, ms: number): void {
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).finished.then(
    () => el.remove(),
    () => el.remove(),
  );
}

/** Play the fireworks; resolves when they have finished or been skipped. */
export function playFireworks(o: FireworksOptions): Promise<void> {
  const { width: W, height: H } = o;
  const G = FIREWORKS.gravity;

  const dim = document.createElement('div');
  dim.className = 'fireworks-dim';
  o.root.append(dim);
  dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 });

  const canvas = document.createElement('canvas');
  canvas.className = 'fireworks-canvas';
  const px = o.scale * (window.devicePixelRatio || 1);
  canvas.width = Math.round(W * px);
  canvas.height = Math.round(H * px);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  o.root.append(canvas);
  const x = canvas.getContext('2d')!;
  x.scale(px, px);

  const catcher = document.createElement('div');
  catcher.className = 'fireworks-skip';
  o.root.append(catcher);

  type Rocket = { x: number; y: number; vx: number; vy: number; burstY: number; suit: Suit; shaped: boolean };
  type Spark = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    max: number;
    color: string;
    glyph: string | null;
    drag: number;
    size: number;
  };
  const rockets: Rocket[] = [];
  const sparks: Spark[] = [];
  let shells = 0;
  let next = 0.2;

  const burst = (r: Rocket) => {
    const n = r.shaped ? FIREWORKS.shapedSparks : FIREWORKS.sparks;
    const speed = rand(420, 560);
    for (let i = 0; i < n; i++) {
      let vx: number;
      let vy: number;
      if (r.shaped) {
        const [ox, oy] = suitOutline(r.suit.glyph, i / n);
        vx = ox * speed;
        vy = oy * speed;
      } else {
        const a = rand(0, Math.PI * 2);
        const s = speed * Math.sqrt(Math.random());
        vx = Math.cos(a) * s;
        vy = Math.sin(a) * s;
      }
      sparks.push({
        x: r.x,
        y: r.y,
        vx,
        vy,
        life: 0,
        max: rand(1.2, 1.8),
        color: r.suit.colors[i % 3]!,
        glyph: null,
        drag: r.shaped ? 1.6 : 1.3,
        size: rand(2.5, 4),
      });
    }
    for (let i = 0; i < FIREWORKS.symbols; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(80, 300);
      sparks.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 100,
        life: 0,
        max: rand(1.6, 2.2),
        color: r.suit.colors[0],
        glyph: r.suit.glyph,
        drag: 1.1,
        size: rand(26, 40),
      });
    }
  };

  const step = (dt: number, t: number): boolean => {
    while (t < FIREWORKS.show && t >= next) {
      const burstY = rand(H * 0.15, H * 0.42);
      // Launched fast enough to slow to a stop at about the burst height.
      rockets.push({
        x: rand(W * 0.15, W * 0.85),
        y: H + 10,
        vx: rand(-80, 80),
        vy: -Math.sqrt(G * (H - burstY)),
        burstY,
        suit: SUITS[shells % 4]!,
        shaped: shells % 2 === 0,
      });
      shells++;
      // Every third rocket follows close behind the one before.
      next += shells % 3 === 0 ? 0.25 : rand(0.55, 0.9);
    }
    // Short glowing streaks: fade the last frame instead of clearing it.
    x.save();
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = 'rgba(0,0,0,0.28)';
    x.fillRect(0, 0, W, H);
    x.restore();
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]!;
      r.vy += G * 0.5 * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      x.fillStyle = 'rgba(255, 230, 170, 0.9)';
      x.beginPath();
      x.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
      x.fill();
      if (r.vy >= -40 || r.y <= r.burstY) {
        burst(r);
        rockets.splice(i, 1);
      }
    }
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (const s of sparks) {
      s.life += dt;
      const k = Math.exp(-s.drag * dt);
      s.vx *= k;
      s.vy = s.vy * k + G * 0.08 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const fade = Math.max(0, 1 - s.life / s.max);
      const twinkle = s.life > s.max * 0.6 ? 0.5 + 0.5 * Math.sin(s.life * 40 + s.x) : 1;
      x.globalAlpha = fade * twinkle;
      x.fillStyle = s.color;
      if (s.glyph) {
        x.font = `${s.size}px serif`;
        x.fillText(s.glyph, s.x, s.y);
      } else {
        x.beginPath();
        x.arc(s.x, s.y, s.size * (0.6 + 0.4 * fade), 0, Math.PI * 2);
        x.fill();
      }
    }
    x.restore();
    for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i]!.life > sparks[i]!.max) sparks.splice(i, 1);
    return t < FIREWORKS.show || rockets.length > 0 || sparks.length > 0;
  };

  return new Promise<void>((resolve) => {
    let stop = false;
    const skip = () => (stop = true);
    // Caught before the table's own Esc handler (which would open the pause menu) and kept from it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      skip();
    };
    catcher.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', onKey, { capture: true });
    const t0 = performance.now();
    let last = t0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!stop && o.alive() && step(dt, (now - t0) / 1000)) {
        requestAnimationFrame(frame);
        return;
      }
      catcher.remove();
      window.removeEventListener('keydown', onKey, { capture: true });
      fadeOut(canvas, 400);
      fadeOut(dim, 700);
      resolve();
    };
    requestAnimationFrame(frame);
  });
}
