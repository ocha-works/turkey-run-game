// Gobble Run — game loop and state machine.
// One clear job: own the states (title, play, caught, escaped), the score
// and the rules that tie the turkey, the farmer and the world together.

import { VIEW_W, VIEW_H, GROUND_Y, STAGES, SCORE, TURKEY, EXIT_X, WORLD_W } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { World } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Renderer } from './render.js';

const State = {
  TITLE: 'title',
  PLAY: 'play',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.input.onFirstGesture = () => this.sounds.ensure();

    this.state = State.TITLE;
    this.time = 0;
    this.score = 0;
    this.lives = TURKEY.maxLives;
    this.maxLives = TURKEY.maxLives;
    this.distance = 0;
    this.cornCollected = 0;
    this.highScore = this.loadHighScore();
    this.stageIndex = 0;
    this.stage = STAGES[0];
    this.stageTime = 0;
    this.stageCardTimer = 0;
    this.paused = false;
    this.camX = 0;
    this.shake = 0;

    this.loadStage(0);
    this.applySceneParam();
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  loadHighScore() {
    try {
      return Number(window.localStorage.getItem('gobble-run-high') || 0) || 0;
    } catch {
      return 0;
    }
  }

  saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      try { window.localStorage.setItem('gobble-run-high', String(this.highScore)); } catch { /* offline hosts may block storage */ }
    }
  }

  loadStage(index) {
    this.stageIndex = index;
    this.stage = STAGES[index];
    this.world = new World(this.stage);
    this.turkey = new Turkey(this.world.startX);
    // The farmer starts ahead, patrolling the middle of the stage.
    this.farmer = new Farmer(900 + index * 150, this.stage.farmerSpeedMul);
    this.stageTime = 0;
    this.stageCardTimer = 2.6;
    this.camX = 0;
  }

  // ?scene=title|play|caught|escaped — deterministic states for screenshots.
  // Still a real render of the game's own code in a browser.
  applySceneParam() {
    const scene = new URLSearchParams(window.location.search).get('scene');
    if (!scene) return;
    if (scene === 'play') {
      this.state = State.PLAY;
      this.startRun();
      this.stageCardTimer = 0; // no intro card in the staged shot
      this.turkey.x = 1180;
      this.turkey.y = GROUND_Y - this.turkey.h;
      this.farmer.x = 760;
      this.farmer.state = 'chase';
      this.farmer.suspicion = 1;
      this.score = 2450;
      this.distance = 1120;
      this.cornCollected = 6;
      this.world.corn[0].taken = true;
      this.world.corn[1].taken = true;
    } else if (scene === 'caught') {
      this.state = State.CAUGHT;
      this.score = 3120;
      this.distance = 1680;
      this.cornCollected = 9;
      this.lives = 0;
      this.saveHighScore();
    } else if (scene === 'escaped') {
      this.state = State.ESCAPED;
      this.score = 8740;
      this.distance = 2480;
      this.cornCollected = 12;
      this.saveHighScore();
    }
  }

  startRun() {
    this.score = 0;
    this.lives = TURKEY.maxLives;
    this.distance = 0;
    this.cornCollected = 0;
    this.loadStage(0);
    this.state = State.PLAY;
    this.sounds.gobble();
  }

  nextStage() {
    this.score += SCORE.stageClearBonus + Math.max(0, Math.floor((60 - this.stageTime)) * SCORE.timeBonusPerSec);
    this.sounds.stageClear();
    if (this.stageIndex + 1 >= STAGES.length) {
      this.score += SCORE.escapeBonus;
      this.state = State.ESCAPED;
      this.sounds.escaped();
      this.saveHighScore();
    } else {
      this.loadStage(this.stageIndex + 1);
    }
  }

  hurt(reason) {
    if (this.turkey.invuln > 0) return;
    this.lives -= 1;
    this.shake = 0.35;
    this.sounds.hurt();
    if (this.lives <= 0) {
      this.state = State.CAUGHT;
      this.sounds.caught();
      this.saveHighScore();
      return;
    }
    // Knock back to a safe spot and grant a breather.
    this.turkey.invuln = 2.0;
    this.turkey.x = Math.max(60, this.turkey.x - 260);
    this.turkey.vx = 0;
    this.farmer.x = Math.max(60, this.farmer.x - 420);
    this.farmer.state = 'search';
    this.farmer.searchTimer = 3;
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    this.update(dt);
    this.draw();
    this.input.endFrame();
    requestAnimationFrame((t) => this.frame(t));
  }

  update(dt) {
    if (this.input.wasPressed('m')) {
      const muted = this.sounds.toggleMute();
      this.mutedNote = muted ? 'MUTED' : 'SOUND ON';
      this.mutedTimer = 1.2;
    }
    if (this.mutedTimer > 0) this.mutedTimer -= dt;
    if (this.shake > 0) this.shake -= dt;

    if (this.state === State.TITLE) {
      if (this.input.wasPressed('enter') || this.clickedButton(VIEW_W / 2 - 150, 540, 300, 62)) {
        this.sounds.ensure();
        this.sounds.click();
        this.startRun();
      }
      return;
    }

    if (this.state === State.CAUGHT || this.state === State.ESCAPED) {
      if (this.input.wasPressed('r', 'enter') || this.clickedButton(VIEW_W / 2 - 150, 460, 300, 62)) {
        this.sounds.click();
        this.startRun();
      }
      return;
    }

    // PLAY
    if (this.input.wasPressed('p')) {
      this.paused = !this.paused;
      return;
    }
    if (this.paused) return;

    this.stageTime += dt;
    if (this.stageCardTimer > 0) this.stageCardTimer -= dt;

    this.turkey.update(dt, this.input, this.world, this.sounds);
    this.world.update(dt, this.turkey.x);
    this.farmer.update(dt, this.turkey, this.sounds);

    // Camera follows the turkey, clamped to the world.
    const targetCam = Math.max(0, Math.min(WORLD_W - VIEW_W, this.turkey.x + this.turkey.w / 2 - VIEW_W * 0.42));
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 6);

    // Corn and feather pickups.
    for (const c of this.world.corn) {
      if (c.taken) continue;
      if (this.overlaps(this.turkey, { x: c.x - 14, y: c.y - 18, w: 28, h: 36 })) {
        c.taken = true;
        this.score += SCORE.corn;
        this.cornCollected += 1;
        this.sounds.corn();
      }
    }
    const f = this.world.feather;
    if (!f.taken && this.overlaps(this.turkey, { x: f.x - 16, y: f.y - 30, w: 32, h: 60 })) {
      f.taken = true;
      this.score += SCORE.goldenFeather;
      this.sounds.feather();
    }

    // Distance score: furthest reach this stage, plus stage offset.
    const stageDistance = this.stageIndex * 1000 + Math.max(0, Math.floor((this.turkey.x - 90) * 0.4));
    if (stageDistance > this.distance) {
      this.score += Math.floor((stageDistance - this.distance) * SCORE.distancePerPx * 10);
      this.distance = stageDistance;
    }

    // Hazards.
    if (this.world.ovenHit(this.turkey)) this.hurt('oven');
    const knife = this.world.knifeHit(this.turkey);
    if (knife) {
      knife.state = 'gone';
      this.hurt('knife');
      this.sounds.knifeWhoosh();
    }
    if (this.farmer.catches(this.turkey)) this.hurt('farmer');

    // Exit gate.
    if (this.world.exitReached(this.turkey.x)) this.nextStage();
  }

  overlaps(a, b) {
    return a.x + a.w > b.x && a.x < b.x + b.w && a.y + a.h > b.y && a.y < b.y + b.h;
  }

  clickedButton(x, y, w, h) {
    if (!this.input.consumeClick()) return false;
    const m = this.input.mouse;
    return m.x >= x && m.x <= x + w && m.y >= y && m.y <= y + h;
  }

  draw() {
    const ctx = this.renderer.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 30, (Math.random() - 0.5) * this.shake * 30);
    }
    const r = this.renderer;
    r.drawBackground(this.stage, this.camX, this.time);
    r.drawDecor(this.stage, this.camX);
    r.drawHideSpots(this.stage, this.camX, this.time, this.state === State.PLAY);
    r.drawOven(this.stage, this.camX, this.time);
    r.drawExit(this.stage, this.camX, this.time);
    r.drawCorn(this.world, this.camX, this.time);
    r.drawKnives(this.world, this.camX);
    r.drawFarmer(this.farmer, this.camX, this.time);
    r.drawTurkey(this.turkey, this.camX, this.time);
    r.drawGround(this.stage, this.camX);

    if (this.state === State.TITLE) r.drawTitle(this, this.time);
    else if (this.state === State.CAUGHT) r.drawEnd(this, 'caught');
    else if (this.state === State.ESCAPED) r.drawEnd(this, 'escaped');
    else {
      r.drawHUD(this);
      if (this.paused) r.drawPaused();
    }

    if (this.mutedTimer > 0) {
      ctx.fillStyle = 'rgba(60,30,10,0.8)';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(this.mutedNote, VIEW_W / 2 - 40, 110);
    }
    ctx.restore();
  }
}

// Boot: the page owns one canvas and one game.
const canvas = document.getElementById('game');
export const game = new Game(canvas);
// Expose a tiny handle for automated play-testing (no network, same page).
window.__gobbleRun = game;
