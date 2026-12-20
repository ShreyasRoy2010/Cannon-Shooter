export function createExplosion(x, y, color = '#ff9a24') {
  return {
    x,
    y,
    age: 0,
    duration: 0.32,
    color
  };
}

export function updateExplosion(effect, deltaTime) {
  effect.age += deltaTime;
}

export function drawExplosion(ctx, effect) {
  const progress = Math.min(1, effect.age / effect.duration);
  const radius = 5 + progress * 20;
  const alpha = 1 - progress;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(effect.x, effect.y);
  ctx.fillStyle = effect.color;
  ctx.beginPath();
  for (let i = 0; i < 12; i += 1) {
    const angle = (Math.PI * 2 * i) / 12;
    const r = i % 2 === 0 ? radius : radius * 0.48;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff0a0';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTrajectory(ctx, startX, startY, vx, vy, gravity, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let t = 0.08; t <= 1.65; t += 0.095) {
    const x = startX + vx * t;
    const y = startY + vy * t + 0.5 * gravity * t * t;
    if (x < 0 || x > 1000 || y < 0 || y > 600) break;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.7, 3.4 - t * 0.7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const HEART_PIXELS = [
  '01100110',
  '11111111',
  '11111111',
  '01111110',
  '00111100',
  '00011000'
];

export function drawHearts(ctx, x, y, lives, align = 'left') {
  const scale = 4;
  const heartWidth = 8 * scale;
  for (let heart = 0; heart < 3; heart += 1) {
    const drawX = align === 'right'
      ? x - heartWidth - heart * 48
      : x + heart * 48;

    ctx.save();
    ctx.globalAlpha = heart < lives ? 1 : 0.2;
    ctx.fillStyle = heart < lives ? '#f01420' : '#aaa';
    for (let row = 0; row < HEART_PIXELS.length; row += 1) {
      for (let col = 0; col < HEART_PIXELS[row].length; col += 1) {
        if (HEART_PIXELS[row][col] === '1') {
          ctx.fillRect(drawX + col * scale, y + row * scale, scale, scale);
        }
      }
    }
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1;
    ctx.strokeRect(drawX, y, heartWidth, HEART_PIXELS.length * scale);
    ctx.restore();
  }
}
