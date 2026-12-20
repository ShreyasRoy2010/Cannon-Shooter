export const CANNON_POSITIONS = {
  player: { x: 78, y: 390 },
  newton: { x: 922, y: 390 }
};

export function getMuzzle(owner, angle) {
  const cannon = CANNON_POSITIONS[owner];
  const localX = 78;
  const localY = owner === 'newton' ? 11.5 : -11.5;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return {
    x: cannon.x + localX * cos - localY * sin,
    y: cannon.y + localX * sin + localY * cos
  };
}

export function drawCannon(ctx, owner, angle) {
  const cannon = CANNON_POSITIONS[owner];

  ctx.save();
  ctx.translate(cannon.x, cannon.y);
  ctx.rotate(angle);

  if (owner === 'newton') ctx.scale(1, -1);

  ctx.fillStyle = '#080808';
  ctx.beginPath();
  ctx.moveTo(-9, -25);
  ctx.lineTo(58, -25);
  ctx.lineTo(76, -19);
  ctx.lineTo(76, -4);
  ctx.lineTo(58, 2);
  ctx.lineTo(-9, 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#333';
  ctx.fillRect(69, -24, 9, 20);
  ctx.fillStyle = '#050505';
  ctx.fillRect(75, -22, 4, 16);
  ctx.restore();

  ctx.save();
  ctx.translate(cannon.x + (owner === 'player' ? 3 : -3), cannon.y + 1);
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const spokeAngle = (Math.PI * 2 * i) / 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(spokeAngle) * 3, Math.sin(spokeAngle) * 3);
    ctx.lineTo(Math.cos(spokeAngle) * 11, Math.sin(spokeAngle) * 11);
    ctx.stroke();
  }
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createCannonball(owner, angle, speed, gravity) {
  const muzzle = getMuzzle(owner, angle);
  return {
    owner,
    x: muzzle.x,
    y: muzzle.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 7,
    age: 0,
    gravity
  };
}

export function drawCannonball(ctx, ball) {
  ctx.save();
  const travelAngle = Math.atan2(ball.vy, ball.vx);
  ctx.translate(ball.x, ball.y);
  ctx.rotate(travelAngle + ball.age * 5);

  ctx.fillStyle = '#ff8a20';
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(-17, -5);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-17, 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#555';
  ctx.beginPath();
  ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}
