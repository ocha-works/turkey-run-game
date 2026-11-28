// Gobble Run — canvas drawing: turkey, farmer, farm, kitchen, HUD, screens.
// One clear job: everything the player sees, drawn from the game state.

import { VIEW_W, VIEW_H, GROUND_Y, WORLD_W, PALETTE, EXIT_X } from './config.js';
import { FarmerState } from './farmer.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  // ---- background -------------------------------------------------------
  drawBackground(stage, camX, time) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (stage.theme === 'kitchen') {
      grad.addColorStop(0, '#f3e3c2');
      grad.addColorStop(1, '#e8cfa0');
    } else {
      grad.addColorStop(0, PALETTE.skyTop);
      grad.addColorStop(0.7, PALETTE.skyBottom);
      grad.addColorStop(1, '#f6d9a0');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (stage.theme !== 'kitchen') {
      // Sun and slow clouds.
      ctx.fillStyle = '#fff0b8';
      ellipse(ctx, 1080 - camX * 0.05, 90, 46, 46);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 430 + time * 12) % (VIEW_W + 260)) - 130 - camX * 0.08;
        ellipse(ctx, cx, 110 + i * 36, 70, 22);
        ellipse(ctx, cx + 44, 118 + i * 36, 52, 18);
      }
      // Rolling autumn hills.
      ctx.fillStyle = '#c98f4e';
      ctx.beginPath();
      ctx.moveTo(0, 560);
      for (let x = 0; x <= VIEW_W; x += 40) {
        ctx.lineTo(x, 540 + Math.sin((x + camX * 0.3) * 0.004) * 22);
      }
      ctx.lineTo(VIEW_W, VIEW_H);
      ctx.lineTo(0, VIEW_H);
      ctx.closePath();
      ctx.fill();
    } else {
      // Kitchen wall tiles and a window with evening light.
      ctx.fillStyle = '#f7ead0';
      ctx.fillRect(0, 0, VIEW_W, 470);
      ctx.strokeStyle = 'rgba(190,150,100,0.5)';
      ctx.lineWidth = 2;
      for (let y = 0; y < 470; y += 58) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
      }
      for (let x = -((camX * 0.2) % 58); x < VIEW_W; x += 58) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke();
      }
      ctx.fillStyle = '#8fb8d8';
      rr(ctx, 120, 90, 220, 180, 10); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ellipse(ctx, 180, 150, 34, 34);
      ctx.strokeStyle = '#7a5230';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(230, 90); ctx.lineTo(230, 270); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(120, 180); ctx.lineTo(340, 180); ctx.stroke();
    }
  }

  drawGround(stage, camX) {
    const ctx = this.ctx;
    if (stage.theme === 'kitchen') {
      ctx.fillStyle = '#b98a5a';
      ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
      ctx.fillStyle = '#a87a4e';
      for (let x = -((camX * 0.5) % 90); x < VIEW_W; x += 90) {
        ctx.fillRect(x, GROUND_Y, 3, VIEW_H - GROUND_Y);
      }
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
      return;
    }
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, GROUND_Y - 6, VIEW_W, 10);
    // Grass tufts scrolling with the world.
    ctx.strokeStyle = '#5d8a35';
    ctx.lineWidth = 3;
    for (let x = -((camX) % 90); x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 4);
      ctx.lineTo(x + 5, GROUND_Y - 16);
      ctx.moveTo(x + 10, GROUND_Y - 4);
      ctx.lineTo(x + 14, GROUND_Y - 14);
      ctx.stroke();
    }
  }

  // ---- scenery ----------------------------------------------------------
  drawDecor(stage, camX) {
    const ctx = this.ctx;
    for (const kind of stage.decor) {
      if (kind === 'barn') this.drawBarn(240 - camX, 300);
      if (kind === 'fence') {
        ctx.strokeStyle = '#7a4a22';
        ctx.lineWidth = 8;
        for (const fx of [700, 1500, 2350]) {
          const x = fx - camX;
          if (x < -80 || x > VIEW_W + 80) continue;
          ctx.beginPath();
          ctx.moveTo(x, GROUND_Y - 58); ctx.lineTo(x + 170, GROUND_Y - 58);
          ctx.moveTo(x, GROUND_Y - 30); ctx.lineTo(x + 170, GROUND_Y - 30);
          ctx.stroke();
          for (let i = 0; i <= 2; i++) {
            ctx.fillStyle = '#6b3f1d';
            ctx.fillRect(x + i * 85 - 4, GROUND_Y - 70, 8, 70);
          }
        }
      }
      if (kind === 'pumpkin') {
        for (const px of [900, 1700]) {
          const x = px - camX;
          if (x < -60 || x > VIEW_W + 60) continue;
          ctx.fillStyle = '#e07820';
          ellipse(ctx, x, GROUND_Y - 18, 26, 20);
          ctx.fillStyle = '#c85f10';
          ellipse(ctx, x - 10, GROUND_Y - 18, 10, 18);
          ellipse(ctx, x + 10, GROUND_Y - 18, 10, 18);
          ctx.fillStyle = '#4e7a2e';
          ctx.fillRect(x - 3, GROUND_Y - 44, 6, 12);
        }
      }
      if (kind === 'tree') {
        for (const tx of [1150, 2050]) {
          const x = tx - camX;
          if (x < -90 || x > VIEW_W + 90) continue;
          ctx.fillStyle = '#6b3f1d';
          ctx.fillRect(x - 10, GROUND_Y - 150, 20, 150);
          ctx.fillStyle = '#c96a1e';
          ellipse(ctx, x, GROUND_Y - 190, 78, 58);
          ctx.fillStyle = '#e08a2e';
          ellipse(ctx, x - 34, GROUND_Y - 160, 46, 34);
          ellipse(ctx, x + 36, GROUND_Y - 165, 44, 32);
        }
      }
      if (kind === 'barrel') {
        for (const bx of [800, 1900]) {
          const x = bx - camX;
          if (x < -60 || x > VIEW_W + 60) continue;
          ctx.fillStyle = '#8a5a2b';
          rr(ctx, x, GROUND_Y - 64, 52, 64, 8); ctx.fill();
          ctx.strokeStyle = '#5d3a17';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 48); ctx.lineTo(x + 52, GROUND_Y - 48); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 18); ctx.lineTo(x + 52, GROUND_Y - 18); ctx.stroke();
        }
      }
      if (kind === 'table') {
        ctx.fillStyle = '#7a4a22';
        ctx.fillRect(620 - camX, GROUND_Y - 120, 260, 18);
        ctx.fillRect(640 - camX, GROUND_Y - 102, 16, 102);
        ctx.fillRect(844 - camX, GROUND_Y - 102, 16, 102);
        ctx.fillStyle = '#e8e0d0';
        ellipse(ctx, 700 - camX, GROUND_Y - 128, 34, 12);
        ctx.fillStyle = '#d94f1e';
        ellipse(ctx, 790 - camX, GROUND_Y - 130, 22, 16);
      }
      if (kind === 'pantry') {
        ctx.fillStyle = '#5d3a17';
        rr(ctx, 2200 - camX, GROUND_Y - 260, 180, 260, 8); ctx.fill();
        ctx.fillStyle = '#e8d9b8';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(2220 - camX, GROUND_Y - 220 + i * 70, 140, 10);
        }
      }
    }
  }

  drawBarn(x, baseY) {
    const ctx = this.ctx;
    if (x < -320 || x > VIEW_W + 60) return;
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(x, baseY + 40, 280, 280);
    ctx.beginPath();
    ctx.moveTo(x - 14, baseY + 46);
    ctx.lineTo(x + 140, baseY - 70);
    ctx.lineTo(x + 294, baseY + 46);
    ctx.closePath();
    ctx.fillStyle = '#7e2c1e';
    ctx.fill();
    ctx.strokeStyle = '#f3e3c2';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 100, baseY + 320); ctx.lineTo(x + 100, baseY + 180);
    ctx.moveTo(x + 180, baseY + 320); ctx.lineTo(x + 180, baseY + 180);
    ctx.moveTo(x + 100, baseY + 180); ctx.lineTo(x + 180, baseY + 180);
    ctx.moveTo(x + 100, baseY + 250); ctx.lineTo(x + 180, baseY + 250);
    ctx.stroke();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(x + 104, baseY + 184, 72, 132);
  }

  // ---- world objects ----------------------------------------------------
  drawHideSpots(stage, camX, time, showLabels = true) {
    const ctx = this.ctx;
    for (const s of stage.hideSpots) {
      const x = s.x - camX;
      if (x < -160 || x > VIEW_W + 60) continue;
      if (s.kind === 'hay') {
        ctx.fillStyle = PALETTE.hay;
        ellipse(ctx, x + s.w / 2, GROUND_Y - 26, s.w / 2 + 8, 44);
        ctx.fillStyle = '#d9a83a';
        ellipse(ctx, x + s.w / 2 - 16, GROUND_Y - 52, 34, 26);
        ctx.strokeStyle = '#b98a2e';
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(x + s.w / 2 + i * 16, GROUND_Y - 60);
          ctx.lineTo(x + s.w / 2 + i * 20, GROUND_Y - 16);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#a9713a';
        rr(ctx, x, GROUND_Y - 78, s.w, 78, 6); ctx.fill();
        ctx.strokeStyle = '#7a4a22';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 52); ctx.lineTo(x + s.w, GROUND_Y - 52); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 26); ctx.lineTo(x + s.w, GROUND_Y - 26); ctx.stroke();
      }
      // Hint label above the spot (only while playing, never on menu screens).
      if (!showLabels) continue;
      ctx.fillStyle = 'rgba(60,30,10,0.75)';
      const label = 'HIDE — hold ↓';
      ctx.font = 'bold 15px sans-serif';
      const w = ctx.measureText(label).width;
      rr(ctx, x + s.w / 2 - w / 2 - 8, GROUND_Y - 118, w + 16, 24, 12); ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.fillText(label, x + s.w / 2 - w / 2, GROUND_Y - 101);
    }
  }

  drawOven(stage, camX, time) {
    const ctx = this.ctx;
    const oven = stage.oven;
    if (!oven) return;
    const x = oven.x - camX;
    const flicker = 0.75 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.1;
    const glow = ctx.createRadialGradient(
      x + oven.w / 2, GROUND_Y - 90, 10,
      x + oven.w / 2, GROUND_Y - 90, 260,
    );
    glow.addColorStop(0, `rgba(255, 122, 26, ${0.5 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 122, 26, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 160, GROUND_Y - 320, oven.w + 320, 320);
    // Oven body.
    ctx.fillStyle = '#4a4a52';
    rr(ctx, x, GROUND_Y - 210, oven.w, 210, 10); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    rr(ctx, x + 18, GROUND_Y - 150, oven.w - 36, 110, 8); ctx.fill();
    ctx.fillStyle = `rgba(255, ${Math.floor(140 + 60 * flicker)}, 40, ${flicker})`;
    rr(ctx, x + 30, GROUND_Y - 138, oven.w - 60, 86, 6); ctx.fill();
    ctx.fillStyle = '#d8d8de';
    ctx.fillRect(x + 18, GROUND_Y - 196, oven.w - 36, 10);
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, x + 50 + i * 55, GROUND_Y - 168, 9, 9);
    }
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('HOT OVEN — DO NOT TOUCH!', x + oven.w / 2 - 118, GROUND_Y - 226);
  }

  drawCorn(world, camX, time) {
    const ctx = this.ctx;
    for (const c of world.corn) {
      if (c.taken) continue;
      const x = c.x - camX;
      if (x < -30 || x > VIEW_W + 30) continue;
      const bob = Math.sin(time * 3 + c.bob) * 4;
      const y = c.y + bob;
      ctx.fillStyle = '#f7c948';
      ellipse(ctx, x, y, 12, 16);
      ctx.fillStyle = '#e0a92e';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(x + i * 6 - 1, y - 12, 2, 24);
      }
      ctx.fillStyle = '#7fae4c';
      ctx.beginPath();
      ctx.moveTo(x - 10, y + 8); ctx.lineTo(x - 16, y + 20); ctx.lineTo(x - 2, y + 14);
      ctx.closePath(); ctx.fill();
    }
    const f = world.feather;
    if (!f.taken) {
      const x = f.x - camX;
      if (x > -40 && x < VIEW_W + 40) {
        const bob = Math.sin(time * 4) * 6;
        ctx.save();
        ctx.translate(x, f.y + bob);
        ctx.rotate(Math.sin(time * 2) * 0.2);
        ctx.fillStyle = '#ffd94a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d94f1e';
        ctx.beginPath();
        ctx.ellipse(0, -6, 5, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#7a4a12';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('+500', x - 16, f.y + bob - 34);
      }
    }
  }

  drawKnives(world, camX) {
    const ctx = this.ctx;
    for (const k of world.knives) {
      const x = k.x - camX;
      if (x < -40 || x > VIEW_W + 40) continue;
      ctx.save();
      ctx.translate(x, k.y);
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.lineTo(10, 26); ctx.lineTo(4, 52); ctx.lineTo(-10, 52);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d3a17';
      ctx.fillRect(-8, 52, 16, 22);
      ctx.restore();
      if (k.state === 'stuck') {
        ctx.fillStyle = 'rgba(217,79,30,0.9)';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('!', x - 3, k.y - 8);
      }
    }
  }

  drawExit(stage, camX, time) {
    const ctx = this.ctx;
    const x = EXIT_X - camX;
    if (x < -80 || x > VIEW_W + 80) return;
    const glow = 0.6 + Math.sin(time * 4) * 0.25;
    ctx.fillStyle = `rgba(127, 174, 76, ${glow})`;
    ctx.fillRect(x - 6, GROUND_Y - 210, 12, 210);
    ctx.fillStyle = '#3f6b1e';
    ctx.fillRect(x - 34, GROUND_Y - 220, 68, 16);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(stage.id === 2 ? 'FREEDOM →' : 'EXIT →', x - 52, GROUND_Y - 232);
  }

  // ---- characters -------------------------------------------------------
  drawTurkey(t, camX, time) {
    const ctx = this.ctx;
    const x = t.x - camX;
    const y = t.y;
    if (x < -90 || x > VIEW_W + 90) return;
    ctx.save();
    // Blink while invulnerable after a hit.
    if (t.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;

    if (t.hidden) {
      // Only the tail fan pokes out of the hay — the farmer walks right past.
      ctx.fillStyle = '#8a5a2b';
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(x + t.w / 2, GROUND_Y - 44);
        ctx.rotate(i * 0.32);
        ctx.beginPath();
        ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    const legSwing = t.moving && t.onGround ? Math.sin(t.stepPhase) * 10 : 0;
    const bob = t.moving && t.onGround ? Math.abs(Math.sin(t.stepPhase)) * -3 : 0;
    const cx = x + t.w / 2;
    const cy = y + t.h + bob;

    // Tail fan.
    ctx.fillStyle = '#6b4423';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(cx - t.facing * 12, cy - 34);
      ctx.rotate(-t.facing * i * 0.28 + (t.facing < 0 ? Math.PI : 0) * 0);
      ctx.beginPath();
      ctx.ellipse(-t.facing * 16 + i * 2, -22, 10, 30, -t.facing * i * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#a9713a';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx - t.facing * 24, cy - 52 + i * 8, 7, 16, -t.facing * i * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs.
    ctx.strokeStyle = '#e07820';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 12); ctx.lineTo(cx - 6 + legSwing, cy);
    ctx.moveTo(cx + 6, cy - 12); ctx.lineTo(cx + 6 - legSwing, cy);
    ctx.stroke();

    // Body.
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, cx, cy - 30, 24, 26);
    ctx.fillStyle = '#a9713a';
    ellipse(ctx, cx + t.facing * 6, cy - 26, 16, 18);

    // Head.
    const hx = cx + t.facing * 20;
    const hy = cy - 58;
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, hx, hy, 13, 13);
    // Beak.
    ctx.fillStyle = '#e07820';
    ctx.beginPath();
    ctx.moveTo(hx + t.facing * 10, hy - 2);
    ctx.lineTo(hx + t.facing * 24, hy + 3);
    ctx.lineTo(hx + t.facing * 10, hy + 7);
    ctx.closePath(); ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d94f1e';
    ellipse(ctx, hx + t.facing * 12, hy + 12, 4, 7);
    // Eye.
    ctx.fillStyle = '#fff';
    ellipse(ctx, hx + t.facing * 4, hy - 4, 4, 4);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, hx + t.facing * 5, hy - 4, 2, 2);
    // Wing.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(cx - t.facing * 4, cy - 30, 12, 18, t.facing * 0.4, 0, Math.PI * 2);
    ctx.fill();

    if (t.dashTime > 0) {
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.8)';
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - t.facing * (20 + i * 14), cy - 44 + i * 8);
        ctx.lineTo(cx - t.facing * (34 + i * 14), cy - 44 + i * 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawFarmer(f, camX, time) {
    const ctx = this.ctx;
    const x = f.x - camX;
    const y = f.y;
    if (x < -110 || x > VIEW_W + 110) return;
    const legSwing = Math.sin(f.walkPhase) * 9;
    const cx = x + f.w / 2;
    const cy = y + f.h;

    // Legs (dark trousers).
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 44); ctx.lineTo(cx - 8 + legSwing, cy);
    ctx.moveTo(cx + 8, cy - 44); ctx.lineTo(cx + 8 - legSwing, cy);
    ctx.stroke();

    // Overalls.
    ctx.fillStyle = '#3f6fb5';
    rr(ctx, cx - 20, cy - 78, 40, 40, 6); ctx.fill();
    ctx.fillRect(cx - 20, cy - 96, 10, 22);
    ctx.fillRect(cx + 10, cy - 96, 10, 22);
    // Shirt.
    ctx.fillStyle = '#c94f38';
    rr(ctx, cx - 22, cy - 96, 44, 24, 8); ctx.fill();
    // Arms reaching forward (he wants that turkey).
    ctx.strokeStyle = '#c94f38';
    ctx.lineWidth = 8;
    const reach = f.state === FarmerState.CHASE || f.state === FarmerState.CORNER ? 14 : 4;
    ctx.beginPath();
    ctx.moveTo(cx + f.dir * 14, cy - 88);
    ctx.lineTo(cx + f.dir * (30 + reach), cy - 70);
    ctx.stroke();

    // Head.
    ctx.fillStyle = '#e8b98a';
    ellipse(ctx, cx, cy - 108, 15, 15);
    // Beard.
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(cx + f.dir * 4, cy - 96, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hat.
    ctx.fillStyle = '#7a5a2e';
    ellipse(ctx, cx, cy - 120, 24, 7);
    ctx.fillRect(cx - 13, cy - 138, 26, 20);
    ctx.fillStyle = '#5d4423';
    ctx.fillRect(cx - 13, cy - 122, 26, 5);
    // Eye.
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, cx + f.dir * 6, cy - 110, 2.5, 2.5);

    // Exclamation when he spots you / corners you.
    if (f.exclaimTimer > 0 || f.state === FarmerState.CORNER) {
      ctx.fillStyle = '#d94f1e';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('!', cx - 5, cy - 148);
    }
    // State tag so the player can read his mood.
    if (f.state === FarmerState.SEARCH) {
      ctx.fillStyle = 'rgba(60,30,10,0.8)';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('?', cx - 5, cy - 146);
    }
  }

  // ---- HUD and screens ---------------------------------------------------
  drawHUD(game) {
    const ctx = this.ctx;
    ctx.fillStyle = PALETTE.hudBg;
    rr(ctx, 14, 12, 560, 64, 12); ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`SCORE ${game.score}`, 30, 40);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`DIST ${Math.max(0, Math.floor(game.distance))}m`, 30, 64);
    ctx.fillText(game.stage.name, 250, 40);
    ctx.fillText(`HI ${game.highScore}`, 250, 64);

    // Lives as hearts.
    for (let i = 0; i < game.maxLives; i++) {
      const hx = 600 + i * 36;
      ctx.fillStyle = i < game.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx + 12, 52);
      ctx.bezierCurveTo(hx, 38, hx - 12, 46, hx + 12, 62);
      ctx.bezierCurveTo(hx + 36, 46, hx + 24, 38, hx + 12, 52);
      ctx.fill();
    }

    // Farmer mood banner.
    if (game.farmer.state === FarmerState.CHASE || game.farmer.state === FarmerState.CORNER) {
      ctx.fillStyle = '#d94f1e';
      rr(ctx, VIEW_W - 260, 12, 246, 40, 10); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(game.farmer.state === FarmerState.CORNER ? 'CORNERED! RUN!' : 'SPOTTED! RUN!', VIEW_W - 244, 40);
    } else if (game.farmer.state === FarmerState.SEARCH) {
      ctx.fillStyle = 'rgba(60,30,10,0.72)';
      rr(ctx, VIEW_W - 260, 12, 246, 40, 10); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('HE IS SEARCHING…', VIEW_W - 246, 40);
    }

    // Controls reminder.
    ctx.fillStyle = 'rgba(60,30,10,0.6)';
    ctx.font = '15px sans-serif';
    ctx.fillText('← → move · ↑ jump · ↓ hide · Shift / click dash · M mute', 16, VIEW_H - 14);

    // Stage intro card.
    if (game.stageCardTimer > 0) {
      ctx.fillStyle = 'rgba(60,30,10,0.8)';
      rr(ctx, VIEW_W / 2 - 320, 150, 640, 110, 16); ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(game.stage.name, VIEW_W / 2, 196);
      ctx.font = '18px sans-serif';
      ctx.fillText(game.stage.subtitle, VIEW_W / 2, 228);
      ctx.textAlign = 'left';
    }
  }

  drawTitle(game, time) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(60, 30, 10, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'center';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('GOBBLE RUN', VIEW_W / 2, 150);
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffd94a';
    ctx.fillText('A Thanksgiving Escape', VIEW_W / 2, 196);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px sans-serif';
    ctx.fillText('You are Pip the turkey. Thanksgiving dinner is coming —', VIEW_W / 2, 250);
    ctx.fillText('outrun the farmer, dodge the oven and the carving knife,', VIEW_W / 2, 278);
    ctx.fillText('and slip out the back door to freedom.', VIEW_W / 2, 306);

    // Big turkey portrait on the title screen.
    const bob = Math.sin(time * 2) * 6;
    ctx.save();
    ctx.translate(VIEW_W / 2, 472 + bob);
    ctx.scale(2.1, 2.1);
    ctx.fillStyle = '#6b4423';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.3);
      ctx.beginPath(); ctx.ellipse(0, -30, 9, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.ellipse(14, -30, 13, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07820';
    ctx.beginPath(); ctx.moveTo(24, -32); ctx.lineTo(40, -27); ctx.lineTo(24, -23); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d94f1e';
    ctx.beginPath(); ctx.ellipse(26, -18, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(18, -34, 4, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.ellipse(19, -34, 2, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Start button.
    ctx.fillStyle = '#d94f1e';
    rr(ctx, VIEW_W / 2 - 150, 540, 300, 62, 14); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('▶  START THE RUN', VIEW_W / 2, 580);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '18px sans-serif';
    ctx.fillText('Click the button or press Enter — ← → move · ↑ jump · ↓ hide · Shift dash', VIEW_W / 2, 640);
    ctx.textAlign = 'left';
  }

  drawEnd(game, kind) {
    const ctx = this.ctx;
    ctx.fillStyle = kind === 'escaped' ? 'rgba(38, 74, 28, 0.42)' : 'rgba(60, 20, 10, 0.5)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText(kind === 'escaped' ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 200);
    ctx.font = '24px sans-serif';
    if (kind === 'escaped') {
      ctx.fillText('Pip slipped out the back door and into the woods.', VIEW_W / 2, 252);
      ctx.fillText('No turkey dinner this Thanksgiving.', VIEW_W / 2, 286);
    } else {
      ctx.fillText('The farmer finally got his hands on Pip…', VIEW_W / 2, 252);
      ctx.fillText('…but every great escape deserves a second try.', VIEW_W / 2, 286);
    }
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffd94a';
    ctx.fillText(`FINAL SCORE  ${game.score}`, VIEW_W / 2, 360);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Best score: ${game.highScore}   ·   Distance: ${Math.floor(game.distance)}m   ·   Corn: ${game.cornCollected}`, VIEW_W / 2, 400);

    ctx.fillStyle = '#d94f1e';
    rr(ctx, VIEW_W / 2 - 150, 460, 300, 62, 14); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('↻  RUN AGAIN', VIEW_W / 2, 500);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '18px sans-serif';
    ctx.fillText('Click the button or press R', VIEW_W / 2, 560);
    ctx.textAlign = 'left';
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(40, 20, 10, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 40);
    ctx.textAlign = 'left';
  }
}
