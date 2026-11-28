// Gobble Run — the farmer: patrol, chase, search, corner.
// One clear job: the hunter's brain — how he finds, chases and loses the turkey.

import { FARMER, GROUND_Y, WORLD_W } from './config.js';

export const FarmerState = {
  PATROL: 'patrol',
  CHASE: 'chase',
  SEARCH: 'search',
  CORNER: 'corner',
};

export class Farmer {
  constructor(x, speedMul) {
    this.x = x;
    this.y = GROUND_Y - FARMER.height;
    this.w = FARMER.width;
    this.h = FARMER.height;
    this.state = FarmerState.PATROL;
    this.dir = -1;
    this.speedMul = speedMul;
    this.patrolFrom = Math.max(60, x - 260);
    this.patrolTo = Math.min(WORLD_W - 120, x + 260);
    this.lastSeenX = x;
    this.searchTimer = 0;
    this.suspicion = 0; // 0..1: fills while the turkey is visible
    this.walkPhase = 0;
    this.exclaimTimer = 0;
  }

  // Can the farmer see the turkey right now? Hidden turkeys are invisible.
  canSee(turkey) {
    if (turkey.hidden) return false;
    const dx = (turkey.x + turkey.w / 2) - (this.x + this.w / 2);
    if (Math.abs(dx) > FARMER.sightRange) return false;
    // A jumping turkey above the fence line is harder to spot at distance.
    const dy = Math.abs((turkey.y + turkey.h) - (this.y + this.h));
    if (dy > 160 && Math.abs(dx) > 260) return false;
    return true;
  }

  update(dt, turkey, sounds) {
    this.exclaimTimer = Math.max(0, this.exclaimTimer - dt);
    const prevState = this.state;
    const sees = this.canSee(turkey);
    const dx = (turkey.x + turkey.w / 2) - (this.x + this.w / 2);

    if (sees) {
      this.suspicion = Math.min(1, this.suspicion + dt * 2.2);
      this.lastSeenX = turkey.x;
    } else {
      this.suspicion = Math.max(0, this.suspicion - dt * 0.5);
    }

    switch (this.state) {
      case FarmerState.PATROL: {
        this.x += this.dir * FARMER.patrolSpeed * this.speedMul * dt;
        if (this.x < this.patrolFrom) { this.x = this.patrolFrom; this.dir = 1; }
        if (this.x > this.patrolTo) { this.x = this.patrolTo; this.dir = -1; }
        if (this.suspicion >= 1) this.state = FarmerState.CHASE;
        break;
      }
      case FarmerState.CHASE: {
        // Cornering: the turkey is near a wall and the farmer smells dinner.
        const nearEdge = turkey.x < 240 || turkey.x > WORLD_W - 300;
        if (nearEdge && Math.abs(dx) < 200) this.state = FarmerState.CORNER;
        else if (!sees && this.suspicion <= 0) {
          this.state = FarmerState.SEARCH;
          this.searchTimer = FARMER.searchTime;
        }
        this.dir = dx >= 0 ? 1 : -1;
        this.x += this.dir * FARMER.chaseSpeed * this.speedMul * dt;
        break;
      }
      case FarmerState.CORNER: {
        this.dir = dx >= 0 ? 1 : -1;
        this.x += this.dir * FARMER.cornerSpeed * this.speedMul * dt;
        if (!sees || Math.abs(dx) > 260) this.state = FarmerState.CHASE;
        break;
      }
      case FarmerState.SEARCH: {
        this.searchTimer -= dt;
        // Wander around the last seen spot, looking.
        const target = this.lastSeenX + Math.sin(this.searchTimer * 1.4) * 120;
        const d = target - this.x;
        this.dir = d >= 0 ? 1 : -1;
        this.x += this.dir * FARMER.searchSpeed * this.speedMul * dt;
        if (this.searchTimer <= 0) {
          this.state = FarmerState.PATROL;
          this.patrolFrom = Math.max(60, this.x - 260);
          this.patrolTo = Math.min(WORLD_W - 120, this.x + 260);
        }
        if (this.suspicion >= 1) this.state = FarmerState.CHASE;
        break;
      }
    }

    if (prevState !== this.state && (this.state === FarmerState.CHASE || this.state === FarmerState.CORNER)) {
      this.exclaimTimer = 0.9;
      sounds.spotted();
    }

    this.x = Math.max(20, Math.min(WORLD_W - this.w - 20, this.x));
    this.walkPhase += dt * Math.abs(this.dir) * 6;
  }

  catches(turkey) {
    if (turkey.hidden || turkey.invuln > 0) return false;
    const overlapX = this.x + this.w > turkey.x + 8 && this.x < turkey.x + turkey.w - 8;
    const overlapY = this.y + this.h > turkey.y + 10 && this.y < turkey.y + turkey.h;
    return overlapX && overlapY;
  }
}
