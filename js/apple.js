export function createApple(x, y, speed, owner, id) {
  return {
    id,
    x,
    y,
    vy: speed,
    owner,
    radius: 15,
    alive: true,
    scored: false
  };
}

export function updateApple(apple, deltaTime) {
  apple.y += apple.vy * deltaTime;
}

export function drawApple(ctx, apple) {
  ctx.save();
  ctx.translate(apple.x, apple.y);

  ctx.strokeStyle = apple.owner === 'player' ? '#2489e8' : '#9a54c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#df1717';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f34635';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 4, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#4c2a15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(2, -17);
  ctx.stroke();

  ctx.fillStyle = '#168c2d';
  ctx.beginPath();
  ctx.ellipse(7, -15, 6, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
