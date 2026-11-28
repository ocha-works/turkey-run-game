// Gobble Run — stage world: corn, knives, the oven, hide spots, the exit.
// One clear job: build a stage's objects and update its moving hazards.

import { GROUND_Y, WORLD_W, EXIT_X, START_X } from './config.js';

// Deterministic pseudo-random so each stage layout is stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(stage) {
    this.stage = stage;
    const rnd = mulberry32(1000 + stage.id * 77);

    // Corn kernels scattered along the run, never inside the oven.
    this.corn = [];
    const oven = stage.oven;
    let placed = 0;
    let guard = 0;
    while (placed < stage.cornCount && guard++ < 400) {
      const x = 260 + rnd() * (WORLD_W - 560);
      if (oven && x > oven.x - 60 && x < oven.x + oven.w + 60) continue;
      const y = GROUND_Y - 34 - rnd() * 90;
      this.corn.push({ x, y, taken: false, bob: rnd() * Math.PI * 2 });
      placed++;
    }
    this.feather = { x: stage.featherAt, y: GROUND_Y - 120, taken: false };

    // Carving knives: swing down from above on a timer.
    this.knives = [];
    this.knifeTimer = 1.2;
    this.knifeEvery = stage.knifeEverySec;

    this.time = 0;
  }

  update(dt, turkeyX) {
    this.time += dt;
    if (this.knifeEvery > 0) {
      this.knifeTimer -= dt;
      if (this.knifeTimer <= 0) {
        this.knifeTimer = this.knifeEvery;
        // A knife drops near (but not exactly on) the turkey: fair, dodgeable.
        const offset = (Math.random() < 0.5 ? -1 : 1) * (90 + Math.random() * 120);
        const x = Math.max(200, Math.min(WORLD_W - 200, turkeyX + offset));
        this.knives.push({ x, y: -80, vy: 0, state: 'falling', stuck: 0 });
      }
    }
    for (const k of this.knives) {
      if (k.state === 'falling') {
        k.vy += 2600 * dt;
        k.y += k.vy * dt;
        if (k.y >= GROUND_Y - 70) {
          k.y = GROUND_Y - 70;
          k.state = 'stuck';
          k.stuck = 1.6;
        }
      } else if (k.state === 'stuck') {
        k.stuck -= dt;
        if (k.stuck <= 0) k.state = 'gone';
      }
    }
    this.knives = this.knives.filter((k) => k.state !== 'gone');
  }

  // True when the turkey's box overlaps the oven's hot zone.
  ovenHit(t) {
    const oven = this.stage.oven;
    if (!oven) return false;
    const inX = t.x + t.w > oven.x + 14 && t.x < oven.x + oven.w - 14;
    const inY = t.y + t.h > GROUND_Y - 150;
    return inX && inY;
  }

  knifeHit(t) {
    for (const k of this.knives) {
      if (k.state === 'gone') continue;
      const kx = k.x - 14, kw = 28, ky = k.y, kh = 78;
      if (t.x + t.w > kx && t.x < kx + kw && t.y + t.h > ky && t.y < ky + kh) return k;
    }
    return null;
  }

  hideSpotAt(x) {
    for (const s of this.stage.hideSpots) {
      if (x > s.x - 30 && x < s.x + s.w + 30) return s;
    }
    return null;
  }

  exitReached(x) {
    return x >= EXIT_X;
  }

  get startX() { return START_X; }
  get exitX() { return EXIT_X; }
}
