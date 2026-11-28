// Gobble Run — the turkey: movement, jumping, dashing, hiding.
// One clear job: the player's body and how it answers the controls.

import { GRAVITY, GROUND_Y, TURKEY, WORLD_W } from './config.js';

export class Turkey {
  constructor(x) {
    this.reset(x);
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y - TURKEY.height;
    this.w = TURKEY.width;
    this.h = TURKEY.height;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = true;
    this.hidden = false;
    this.hideSpot = null;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.stepPhase = 0;
    this.moving = false;
  }

  update(dt, input, world, sounds) {
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.invuln = Math.max(0, this.invuln - dt);

    const left = input.held('arrowleft', 'a');
    const right = input.held('arrowright', 'd');
    const wantJump = input.wasPressed('arrowup', 'w', ' ');
    const wantHide = input.held('arrowdown', 's');
    const wantDash = input.wasPressed('shift') || input.consumeClick();

    // Hiding: stand still inside a haystack or crate and the farmer loses you.
    if (this.hidden) {
      if (left || right || wantJump) {
        this.hidden = false;
        this.hideSpot = null;
      } else {
        this.vx = 0;
        this.vy = 0;
        return;
      }
    } else if (wantHide && this.onGround) {
      const spot = world.hideSpotAt(this.x + this.w / 2);
      if (spot) {
        this.hidden = true;
        this.hideSpot = spot;
        this.x = spot.x + spot.w / 2 - this.w / 2;
        this.vx = 0;
        return;
      }
    }

    // Dash: a short burst toward the facing direction (or the click side).
    if (wantDash && this.dashCooldown <= 0 && !this.hidden) {
      this.dashTime = TURKEY.dashTime;
      this.dashCooldown = TURKEY.dashCooldown;
      this.invuln = Math.max(this.invuln, TURKEY.dashTime + 0.05);
      sounds.dash();
    }

    let target = 0;
    if (left) { target = -TURKEY.runSpeed; this.facing = -1; }
    if (right) { target = TURKEY.runSpeed; this.facing = 1; }

    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.vx = this.facing * TURKEY.dashSpeed;
    } else {
      const accel = this.onGround ? 2600 : 1700;
      if (target !== 0) {
        this.vx += Math.sign(target - this.vx) * Math.min(accel * dt, Math.abs(target - this.vx));
      } else {
        const dec = (this.onGround ? 2200 : 600) * dt;
        this.vx = Math.abs(this.vx) <= dec ? 0 : this.vx - Math.sign(this.vx) * dec;
      }
    }

    if (wantJump && this.onGround) {
      this.vy = -TURKEY.jumpSpeed;
      this.onGround = false;
      sounds.jump();
    }

    this.vy += GRAVITY * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.y >= GROUND_Y - this.h) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
      this.onGround = true;
    }
    if (this.x < 20) this.x = 20;
    if (this.x > WORLD_W - this.w - 20) this.x = WORLD_W - this.w - 20;

    this.moving = Math.abs(this.vx) > 30;
    if (this.moving && this.onGround) this.stepPhase += dt * Math.abs(this.vx) * 0.045;
  }
}
