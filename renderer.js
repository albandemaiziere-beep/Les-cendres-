
export function worldToScreen(x, y, w, h, cameraX = 0, cameraY = 0) {
  const dx = x - cameraX;
  const dy = y - cameraY;

  return {
    x: w / 2 + (dx - dy) * 0.72,
    y: h / 2 + (dx + dy) * 0.36
  };
}

function tileVariation(x, y, seed) {
  let n = Math.floor(x / 64) * 374761393
        + Math.floor(y / 64) * 668265263
        + seed * 1442695041;

  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);

  return (n >>> 0) % 5;
}

function drawGround(ctx, w, h, cameraX, cameraY, seed) {
  const tileSize = 64;

  const startX = Math.floor((cameraX - 1200) / tileSize) * tileSize;
  const endX = cameraX + 1200;
  const startY = Math.floor((cameraY - 1200) / tileSize) * tileSize;
  const endY = cameraY + 1200;

  const colors = [
    '#26291f',
    '#292c21',
    '#282a20',
    '#25281e',
    '#2a2c22'
  ];

  for (let y = startY; y <= endY; y += tileSize) {
    for (let x = startX; x <= endX; x += tileSize) {
      const p = worldToScreen(x, y, w, h, cameraX, cameraY);

      if (
        p.x < -100 || p.x > w + 100 ||
        p.y < -100 || p.y > h + 100
      ) continue;

      const variation = tileVariation(x, y, seed);

      ctx.fillStyle = colors[variation];
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 23);
      ctx.lineTo(p.x + 46, p.y);
      ctx.lineTo(p.x, p.y + 23);
      ctx.lineTo(p.x - 46, p.y);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawScenery(ctx, p, type) {
  ctx.fillStyle = '#171a15';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (type === 'rock') {
    ctx.fillStyle = '#4b4b3b';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 5, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#454536';
    ctx.fillRect(p.x - 3, p.y - 24, 6, 23);

    ctx.strokeStyle = '#454536';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 17);
    ctx.lineTo(p.x - 10, p.y - 29);
    ctx.moveTo(p.x, p.y - 19);
    ctx.lineTo(p.x + 9, p.y - 30);
    ctx.stroke();
  }
}

function drawHero(ctx, w, h, player, cameraX, cameraY) {
  const p = worldToScreen(
    player.x, player.y, w, h, cameraX, cameraY
  );

  ctx.save();
  ctx.translate(p.x, p.y);

  ctx.fillStyle = '#0c0b09';
  ctx.beginPath();
  ctx.ellipse(0, 4, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#514334';
  ctx.fillRect(-8, -25, 16, 24);

  ctx.fillStyle = '#8c7657';
  ctx.fillRect(-6, -33, 12, 10);

  ctx.fillStyle = '#c2a16b';
  ctx.fillRect(-5, -35, 10, 5);

  ctx.fillStyle = '#9d9a8b';
  ctx.fillRect(8, -22, 4, 19);

  ctx.fillStyle = '#c1bba8';
  ctx.fillRect(9, -26, 3, 8);

  ctx.restore();
}

function drawEnemy(ctx, w, h, enemy, target, cameraX, cameraY) {
  const p = worldToScreen(
    enemy.x, enemy.y, w, h, cameraX, cameraY
  );

  ctx.save();
  ctx.translate(p.x, p.y);

  ctx.fillStyle = '#0b0a09';
  ctx.beginPath();
  ctx.ellipse(0, 3, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = enemy.type === 'squelette' ? '#b8b19a' : '#6d7650';
  ctx.fillRect(-7, -22, 14, 20);

  ctx.fillStyle = '#d2c9ad';
  ctx.fillRect(-6, -30, 12, 10);

  ctx.fillStyle = '#17130f';
  ctx.fillRect(-4, -26, 3, 2);
  ctx.fillRect(2, -26, 3, 2);

  if (target === enemy) {
    ctx.strokeStyle = '#d7ad62';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 2, 17, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#100d0b';
  ctx.fillRect(-13, -39, 26, 3);

  ctx.fillStyle = '#a33b30';
  ctx.fillRect(
    -13,
    -39,
    26 * Math.max(0, enemy.hp / enemy.maxHp),
    3
  );

  ctx.restore();
}

function drawLoot(ctx, p, loot) {
  ctx.fillStyle =
    loot.kind === 'gold' ? '#d4ae45' :
    loot.kind === 'potion' ? '#a9433a' :
    loot.item?.quality === 'rare' ? '#e6c45f' :
    '#78a9e8';

  ctx.beginPath();
  ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#17120b';
  ctx.stroke();
}

export function render(ctx, w, h, player, world, target) {
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#24271e';
  ctx.fillRect(0, 0, w, h);

  // La caméra suit le joueur.
  const cameraX = player.x;
  const cameraY = player.y;

  // Terrain renouvelé selon la graine de l'expédition.
  drawGround(
    ctx,
    w,
    h,
    cameraX,
    cameraY,
    world.seed || 1
  );

  const actors = [];

  for (const scenery of world.scenery) {
    const p = worldToScreen(
      scenery.x, scenery.y, w, h, cameraX, cameraY
    );

    actors.push({
      depth: scenery.x + scenery.y,
      draw: () => drawScenery(ctx, p, scenery.type)
    });
  }

  for (const loot of world.loot) {
    if (!loot.taken) {
      const p = worldToScreen(
        loot.x, loot.y, w, h, cameraX, cameraY
      );

      actors.push({
        depth: loot.x + loot.y,
        draw: () => drawLoot(ctx, p, loot)
      });
    }
  }

  for (const enemy of world.enemies) {
    if (enemy.alive) {
      actors.push({
        depth: enemy.x + enemy.y,
        draw: () => drawEnemy(
          ctx, w, h, enemy, target, cameraX, cameraY
        )
      });
    }
  }

  actors.push({
    depth: player.x + player.y,
    draw: () => drawHero(
      ctx, w, h, player, cameraX, cameraY
    )
  });

  // Affichage des éléments du plus éloigné au plus proche.
  actors.sort((a, b) => a.depth - b.depth);

  for (const actor of actors) {
    actor.draw();
  }
}
