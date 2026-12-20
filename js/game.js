import { createApple, updateApple, drawApple } from './apple.js';
import { CANNON_POSITIONS, createCannonball, drawCannon, drawCannonball, getMuzzle } from './cannon.js';
import { NewtonBot } from './bot.js';
import { createExplosion, updateExplosion, drawExplosion, drawTrajectory, drawHearts } from './effects.js';
import { getHighScore, saveHighScore, formatScore } from './storage.js';

const WIDTH = 1000;
const HEIGHT = 600;
const GRAVITY = 470;
const KNIFE_LINE = 365;
const PLAYER_SHOT_SPEED = 630;

const APPLE_SPEEDS = {
  easy: 78,
  medium: 112,
  hard: 154
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function distanceSquared(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function groundY(x) {
  const distanceFromMiddle = Math.abs((x - WIDTH / 2) / (WIDTH / 2));
  return 445 - 42 * Math.pow(distanceFromMiddle, 0.82);
}

function drawTree(ctx) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#754018';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(500, 410);
  ctx.lineTo(500, 80);
  ctx.moveTo(500, 190);
  ctx.lineTo(375, 48);
  ctx.moveTo(500, 180);
  ctx.lineTo(635, 35);
  ctx.moveTo(495, 260);
  ctx.lineTo(330, 125);
  ctx.moveTo(505, 255);
  ctx.lineTo(690, 115);
  ctx.stroke();

  ctx.fillStyle = '#754018';
  ctx.beginPath();
  ctx.moveTo(468, 405);
  ctx.lineTo(480, 170);
  ctx.lineTo(488, 65);
  ctx.lineTo(512, 65);
  ctx.lineTo(520, 170);
  ctx.lineTo(532, 405);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#35a51e';
  ctx.beginPath();
  ctx.moveTo(255, 105);
  ctx.bezierCurveTo(245, 55, 290, 15, 345, 22);
  ctx.bezierCurveTo(365, -12, 430, -8, 457, 20);
  ctx.bezierCurveTo(495, -15, 555, -12, 578, 22);
  ctx.bezierCurveTo(628, -5, 690, 15, 700, 58);
  ctx.bezierCurveTo(755, 58, 778, 98, 748, 132);
  ctx.bezierCurveTo(714, 165, 652, 151, 620, 138);
  ctx.bezierCurveTo(575, 168, 520, 148, 500, 135);
  ctx.bezierCurveTo(455, 162, 400, 153, 370, 133);
  ctx.bezierCurveTo(320, 155, 270, 142, 255, 105);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGround(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 404);
  ctx.quadraticCurveTo(105, 403, 190, 425);
  ctx.quadraticCurveTo(275, 451, 385, 448);
  ctx.lineTo(615, 448);
  ctx.quadraticCurveTo(730, 446, 815, 420);
  ctx.quadraticCurveTo(920, 390, 1000, 390);
  ctx.lineTo(1000, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fillStyle = '#16dc19';
  ctx.fill();

  ctx.strokeStyle = '#111';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 404);
  ctx.quadraticCurveTo(105, 403, 190, 425);
  ctx.quadraticCurveTo(275, 451, 385, 448);
  ctx.lineTo(615, 448);
  ctx.quadraticCurveTo(730, 446, 815, 420);
  ctx.quadraticCurveTo(920, 390, 1000, 390);
  ctx.stroke();
}

function drawTableAndKnives(ctx) {
  ctx.fillStyle = '#e21b22';
  ctx.beginPath();
  ctx.moveTo(390, 395);
  ctx.quadraticCurveTo(500, 378, 610, 395);
  ctx.lineTo(625, 448);
  ctx.lineTo(375, 448);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b50c14';
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let i = 0; i < 11; i += 1) {
    const x = 414 + i * 17.2;
    const tipOffset = (i % 2) * 2;

    ctx.fillStyle = '#6b3a1d';
    ctx.fillRect(x - 3, 366, 6, 30);

    ctx.fillStyle = '#b9bec4';
    ctx.beginPath();
    ctx.moveTo(x - 5, 368);
    ctx.lineTo(x - 5, 340 + tipOffset);
    ctx.quadraticCurveTo(x, 325 + tipOffset, x + 5, 340 + tipOffset);
    ctx.lineTo(x + 5, 368);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8e969d';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawScoreBox(ctx, x, y, width, lines, align = 'left') {
  ctx.save();
  ctx.fillStyle = '#777166';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 60, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = align;
  lines.forEach((line, index) => {
    ctx.fillText(line, align === 'left' ? x + 12 : x + width - 12, y + 22 + index * 21);
  });
  ctx.restore();
}

export class Game {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;
    this.running = false;
    this.animationFrame = null;
    this.lastFrameTime = 0;
    this.pointer = { x: 300, y: 250 };
    this.isAiming = false;
    this.playerAngle = -0.55;
    this.bot = new NewtonBot('medium');

    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.loop = this.loop.bind(this);

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  start(options) {
    this.stop();
    this.options = {
      difficulty: options.difficulty,
      frequency: Number(options.frequency)
    };
    this.state = {
      playerScore: 0,
      newtonScore: 0,
      playerLives: 3,
      newtonLives: 3,
      highScore: getHighScore(),
      apples: [],
      projectiles: [],
      explosions: [],
      spawnTimer: 0.35,
      appleId: 0,
      nextOwner: 'player',
      gameOver: false
    };
    this.bot.reset(this.options.difficulty);
    this.playerAngle = -0.55;
    this.isAiming = false;
    this.lastFrameTime = 0;
    this.running = true;
    this.animationFrame = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  getPointerPosition(event) {
    const bounds = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * HEIGHT
    };
  }

  handlePointerDown(event) {
    if (!this.running || event.button !== 0) return;
    event.preventDefault();
    this.isAiming = true;
    this.pointer = this.getPointerPosition(event);
    this.updatePlayerAim();
    this.canvas.setPointerCapture(event.pointerId);
  }

  handlePointerMove(event) {
    if (!this.running || !this.isAiming) return;
    this.pointer = this.getPointerPosition(event);
    this.updatePlayerAim();
  }

  handlePointerUp(event) {
    if (!this.running || !this.isAiming) return;
    this.pointer = this.getPointerPosition(event);
    this.updatePlayerAim();
    this.isAiming = false;
    this.firePlayerCannon();
  }

  updatePlayerAim() {
    let angle = this.playerAngle;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const muzzle = getMuzzle('player', angle);
      const dx = Math.max(25, this.pointer.x - muzzle.x);
      const dy = this.pointer.y - muzzle.y;
      const a = (GRAVITY * dx * dx) / (2 * PLAYER_SHOT_SPEED * PLAYER_SHOT_SPEED);
      const discriminant = dx * dx - 4 * a * (a - dy);

      if (discriminant >= 0 && a > 0.001) {
        const tangent = (-dx + Math.sqrt(discriminant)) / (2 * a);
        angle = Math.atan(tangent);
      } else {
        angle = Math.atan2(dy, dx) - 0.16;
      }
      angle = clamp(angle, -1.48, -0.08);
    }

    this.playerAngle = angle;
  }

  firePlayerCannon() {
    if (this.state.projectiles.filter((ball) => ball.owner === 'player').length >= 4) return;
    this.state.projectiles.push(
      createCannonball('player', this.playerAngle, PLAYER_SHOT_SPEED, GRAVITY)
    );
  }

  spawnApple() {
    const activeCount = this.state.apples.filter((apple) => apple.alive).length;
    if (activeCount >= this.options.frequency) return;

    const x = 385 + Math.random() * 230;
    const baseSpeed = APPLE_SPEEDS[this.options.difficulty] || APPLE_SPEEDS.medium;
    const speed = baseSpeed * (0.88 + Math.random() * 0.24);
    const apple = createApple(x, 42, speed, this.state.nextOwner, this.state.appleId);
    this.state.appleId += 1;
    this.state.nextOwner = this.state.nextOwner === 'player' ? 'newton' : 'player';
    this.state.apples.push(apple);
  }

  update(deltaTime) {
    const state = this.state;
    if (!state || state.gameOver) return;

    state.spawnTimer -= deltaTime;
    if (state.spawnTimer <= 0) {
      this.spawnApple();
      state.spawnTimer = 0.92;
    }

    state.apples.forEach((apple) => {
      if (apple.alive) updateApple(apple, deltaTime);
    });

    state.projectiles = state.projectiles.filter((ball) => {
      if (ball.owner !== 'newton' || ball.targetId === undefined) return true;
      return state.apples.some((apple) => apple.alive && apple.id === ball.targetId);
    });

    const pendingNewtonTargets = state.projectiles
      .filter((ball) => ball.owner === 'newton' && ball.targetId !== undefined)
      .map((ball) => ball.targetId);
    const botShot = this.bot.update(deltaTime, state.apples, pendingNewtonTargets, GRAVITY);
    if (botShot) {
      const projectile = createCannonball('newton', botShot.angle, botShot.speed, GRAVITY);
      projectile.targetId = botShot.targetId;
      state.projectiles.push(projectile);
    }

    for (let ballIndex = state.projectiles.length - 1; ballIndex >= 0; ballIndex -= 1) {
      const ball = state.projectiles[ballIndex];
      ball.age += deltaTime;
      ball.vy += ball.gravity * deltaTime;
      ball.x += ball.vx * deltaTime;
      ball.y += ball.vy * deltaTime;

      let hitApple = false;
      for (const apple of state.apples) {
        if (!apple.alive || apple.scored) continue;
        const hitRadius = apple.radius + ball.radius + 1;
        if (distanceSquared(ball, apple) <= hitRadius * hitRadius) {
          apple.alive = false;
          apple.scored = true;
          hitApple = true;
          state.explosions.push(createExplosion(apple.x, apple.y, '#ffb52c'));

          if (ball.owner === 'player') {
            state.playerScore += 1;
            const savedHigh = saveHighScore(state.playerScore);
            if (savedHigh > state.highScore) {
              state.highScore = savedHigh;
              if (this.callbacks.onHighScoreChange) this.callbacks.onHighScoreChange(state.highScore);
            }
          } else {
            state.newtonScore += 1;
          }
          break;
        }
      }

      if (hitApple) {
        state.projectiles.splice(ballIndex, 1);
        continue;
      }

      const hitGround = ball.y >= groundY(clamp(ball.x, 0, WIDTH)) - 5;
      const outOfBounds = ball.x < -30 || ball.x > WIDTH + 30 || ball.y > HEIGHT + 30;
      if (hitGround || outOfBounds || ball.age > 3) {
        if (hitGround) state.explosions.push(createExplosion(ball.x, ball.y, '#ff7920'));
        state.projectiles.splice(ballIndex, 1);
      }
    }

    for (let i = state.apples.length - 1; i >= 0; i -= 1) {
      const apple = state.apples[i];
      if (apple.alive && apple.y >= KNIFE_LINE) {
        apple.alive = false;
        state.explosions.push(createExplosion(apple.x, KNIFE_LINE, '#ff4d33'));
        if (apple.owner === 'player') {
          state.playerLives = Math.max(0, state.playerLives - 1);
        } else {
          state.newtonLives = Math.max(0, state.newtonLives - 1);
        }
      }
    }

    state.apples = state.apples.filter((apple) => apple.alive);
    state.explosions.forEach((effect) => updateExplosion(effect, deltaTime));
    state.explosions = state.explosions.filter((effect) => effect.age < effect.duration);

    if (state.playerLives <= 0 || state.newtonLives <= 0) {
      this.finishMatch();
    }
  }

  finishMatch() {
    if (!this.running || this.state.gameOver) return;
    this.state.gameOver = true;
    this.stop();

    let winner = 'draw';
    if (this.state.playerScore > this.state.newtonScore) winner = 'player';
    if (this.state.newtonScore > this.state.playerScore) winner = 'newton';

    if (this.callbacks.onGameOver) {
      this.callbacks.onGameOver({
        winner,
        playerScore: this.state.playerScore,
        newtonScore: this.state.newtonScore,
        highScore: this.state.highScore,
        playerLives: this.state.playerLives,
        newtonLives: this.state.newtonLives
      });
    }
  }

  drawBackground() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawTree(ctx);
    drawGround(ctx);
    drawTableAndKnives(ctx);
  }

  drawHUD() {
    const ctx = this.ctx;
    const state = this.state;

    drawScoreBox(ctx, 10, 8, 165, [
      `Your Score: ${formatScore(state.playerScore)}`,
      `Your High Score: ${formatScore(state.highScore)}`
    ], 'left');
    drawScoreBox(ctx, 825, 8, 165, [
      `Newton's Score: ${formatScore(state.newtonScore)}`
    ], 'right');

    drawHearts(ctx, 20, 87, state.playerLives, 'left');
    drawHearts(ctx, 980, 87, state.newtonLives, 'right');
  }

  drawAiming() {
    if (!this.isAiming) return;
    const muzzle = getMuzzle('player', this.playerAngle);
    const vx = Math.cos(this.playerAngle) * PLAYER_SHOT_SPEED;
    const vy = Math.sin(this.playerAngle) * PLAYER_SHOT_SPEED;
    drawTrajectory(this.ctx, muzzle.x, muzzle.y, vx, vy, GRAVITY, '#555');
  }

  draw() {
    if (!this.state) return;
    const ctx = this.ctx;
    this.drawBackground();
    this.drawHUD();


    drawCannon(ctx, 'player', this.playerAngle);
    drawCannon(ctx, 'newton', this.bot.angle);

    this.drawAiming();

    this.state.apples.forEach((apple) => drawApple(ctx, apple));
    this.state.projectiles.forEach((ball) => drawCannonball(ctx, ball));
    this.state.explosions.forEach((effect) => drawExplosion(ctx, effect));
  }

  loop(timestamp) {
    if (!this.running) return;
    const deltaTime = this.lastFrameTime === 0
      ? 0
      : clamp((timestamp - this.lastFrameTime) / 1000, 0, 0.05);
    this.lastFrameTime = timestamp;

    this.update(deltaTime);
    this.draw();

    if (this.running) {
      this.animationFrame = requestAnimationFrame(this.loop);
    }
  }
}
