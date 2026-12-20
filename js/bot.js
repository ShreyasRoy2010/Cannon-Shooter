import { CANNON_POSITIONS, getMuzzle } from './cannon.js';

const KNIFE_LINE = 365;

const DIFFICULTY_SETTINGS = {
  easy: {
    reactionTime: 1.12,
    predictionFactor: 0.18,
    aimError: 0.19,
    preferredSpeed: 515,
    maxProjectiles: 1
  },
  medium: {
    reactionTime: 0.76,
    predictionFactor: 0.72,
    aimError: 0.085,
    preferredSpeed: 555,
    maxProjectiles: 2
  },
  hard: {
    reactionTime: 0.48,
    predictionFactor: 1,
    aimError: 0.035,
    preferredSpeed: 595,
    maxProjectiles: 2
  }
};

function findIntercept(apple, difficulty, gravity) {
  const settings = DIFFICULTY_SETTINGS[difficulty] || DIFFICULTY_SETTINGS.medium;
  const cannon = CANNON_POSITIONS.newton;
  let best = null;
  let bestCost = Infinity;

  for (let time = 0.28; time <= 1.65; time += 0.025) {
    const targetX = apple.x;
    const targetY = apple.y + apple.vy * time * settings.predictionFactor;

    if (apple.y + apple.vy * time >= KNIFE_LINE - 7) continue;

    let angle = Math.atan2(targetY - cannon.y, targetX - cannon.x);
    let vx = 0;
    let vy = 0;

    for (let iteration = 0; iteration < 6; iteration += 1) {
      const muzzle = getMuzzle('newton', angle);
      const dx = targetX - muzzle.x;
      const dy = targetY - muzzle.y;
      vx = dx / time;
      vy = (dy - 0.5 * gravity * time * time) / time;
      angle = Math.atan2(vy, vx);
    }

    const speed = Math.hypot(vx, vy);
    if (vx >= -100 || speed < 350 || speed > 690) continue;

    const speedCost = Math.abs(speed - settings.preferredSpeed) * 0.75;
    const timeCost = time * 27;
    const cost = speedCost + timeCost;

    if (cost < bestCost) {
      bestCost = cost;
      best = { angle, speed, time };
    }
  }

  if (!best) return null;

  best.angle += (Math.random() * 2 - 1) * settings.aimError;
  return {
    angle: best.angle,
    speed: best.speed,
    time: best.time
  };
}

export class NewtonBot {
  constructor(difficulty = 'medium') {
    this.reset(difficulty);
  }

  reset(difficulty) {
    this.difficulty = difficulty;
    this.settings = DIFFICULTY_SETTINGS[difficulty] || DIFFICULTY_SETTINGS.medium;
    this.reactionTimer = this.settings.reactionTime * 0.7;
    this.shotCooldown = 0;
    this.angle = -Math.PI + 0.48;
  }

  update(deltaTime, apples, pendingTargetIds, gravity) {
    this.reactionTimer = Math.max(0, this.reactionTimer - deltaTime);
    this.shotCooldown = Math.max(0, this.shotCooldown - deltaTime);

    const pending = new Set(pendingTargetIds);
    const activeNewtonShots = pendingTargetIds.length;
    if (
      this.reactionTimer > 0 ||
      this.shotCooldown > 0 ||
      activeNewtonShots >= this.settings.maxProjectiles
    ) {
      return null;
    }

    const available = apples.filter(
      (apple) => apple.alive && apple.owner === 'newton' && !pending.has(apple.id)
    );

    if (available.length === 0) {
      this.reactionTimer = 0.16;
      return null;
    }

    available.sort((a, b) => {
      const aTime = (KNIFE_LINE - a.y) / Math.max(a.vy, 1);
      const bTime = (KNIFE_LINE - b.y) / Math.max(b.vy, 1);
      return aTime - bTime;
    });

    const target = available[0];
    const aim = findIntercept(target, this.difficulty, gravity);
    this.reactionTimer = this.settings.reactionTime;

    if (!aim) {
      this.reactionTimer = this.settings.reactionTime * 0.55;
      return null;
    }

    this.angle = aim.angle;
    this.shotCooldown = this.settings.reactionTime * 0.5;

    return {
      angle: aim.angle,
      speed: aim.speed,
      flightTime: aim.time,
      targetId: target.id
    };
  }
}
