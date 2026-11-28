// Gobble Run — game configuration: stages, tuning, palette.
// One clear job: every number the game balances on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const GRAVITY = 2400;
export const WORLD_W = 2600;

export const TURKEY = {
  width: 46,
  height: 54,
  runSpeed: 340,
  dashSpeed: 720,
  dashTime: 0.22,
  dashCooldown: 1.1,
  jumpSpeed: 820,
  maxLives: 3,
};

export const FARMER = {
  width: 52,
  height: 96,
  patrolSpeed: 120,
  chaseSpeed: 300,
  cornerSpeed: 380,
  searchSpeed: 170,
  sightRange: 420,
  catchRange: 46,
  // How long the farmer keeps hunting the last seen spot before giving up.
  searchTime: 4.0,
};

export const SCORE = {
  corn: 100,
  goldenFeather: 500,
  distancePerPx: 0.05,
  stageClearBonus: 1000,
  timeBonusPerSec: 25,
  escapeBonus: 2500,
};

// Autumn palette: warm farm browns, harvest gold, kitchen cream.
export const PALETTE = {
  skyTop: '#f7c873',
  skyBottom: '#fdeec9',
  ground: '#8a5a2b',
  groundTop: '#a9713a',
  grass: '#7fae4c',
  barnRed: '#a83c2a',
  hay: '#e8b64c',
  ovenGlow: '#ff7a1a',
  hudBg: 'rgba(60, 30, 10, 0.72)',
  hudText: '#fff3d6',
  accent: '#d94f1e',
};

export const STAGES = [
  {
    id: 0,
    name: 'Stage 1 — The Farmyard',
    subtitle: 'Dawn on the farm. Slip past the farmer, reach the barn gate.',
    theme: 'farmyard',
    farmerSpeedMul: 1.0,
    knifeEverySec: 0, // no knives yet
    oven: null,
    cornCount: 9,
    featherAt: 1900,
    hideSpots: [
      { x: 520, w: 110, kind: 'hay' },
      { x: 1250, w: 110, kind: 'hay' },
      { x: 2050, w: 110, kind: 'hay' },
    ],
    decor: ['fence', 'pumpkin', 'tree', 'barn'],
  },
  {
    id: 1,
    name: 'Stage 2 — Barn & Yard',
    subtitle: 'The farmer is on to you. The knives are out — keep moving.',
    theme: 'barn',
    farmerSpeedMul: 1.12,
    knifeEverySec: 3.4,
    oven: null,
    cornCount: 10,
    featherAt: 2150,
    hideSpots: [
      { x: 430, w: 110, kind: 'hay' },
      { x: 1100, w: 120, kind: 'crate' },
      { x: 1780, w: 110, kind: 'hay' },
      { x: 2280, w: 120, kind: 'crate' },
    ],
    decor: ['fence', 'barrel', 'tree', 'barn'],
  },
  {
    id: 2,
    name: 'Stage 3 — The Kitchen',
    subtitle: 'The oven is hot and the carving knife is sharp. Run for the back door!',
    theme: 'kitchen',
    farmerSpeedMul: 1.25,
    knifeEverySec: 2.4,
    oven: { x: 1450, w: 220 },
    cornCount: 10,
    featherAt: 900,
    hideSpots: [
      { x: 380, w: 120, kind: 'crate' },
      { x: 1050, w: 120, kind: 'crate' },
      { x: 1980, w: 120, kind: 'crate' },
    ],
    decor: ['table', 'pantry', 'window'],
  },
];

export const EXIT_X = WORLD_W - 120;
export const START_X = 90;
