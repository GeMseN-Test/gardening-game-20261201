// Kebun Gemsen — canvas rendering. One job: draw the garden, the crops at
// every growth stage, the watering can in hand, the seed and harvest
// inventories and the season calendar, so the screenshots show a complete
// gardening game at a glance.

import {
  VIEW_W, VIEW_H, COLS, ROWS, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y,
  BOARD_X, BOARD_Y, PANEL_X, PANEL_W, CROPS, CROP_KEYS, STAGE_NAMES,
  FEATURED_BY_DAY, SEASON_DAYS, SEASON_NAME, WIN_COINS,
} from './config.js';
import { featuredCrop, isFestival, isMature, levelOf, sellPriceOf, stageOf } from './world.js';

const CREAM = '#fff8e7';
const DARK = '#2b3a24';
const GREEN_DARK = '#3d6b35';
const GREEN = '#69b578';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function coin(ctx, x, y, r) {
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'C', x - 4, y + 5, r + 4, '#8a6d00', 'bold');
}

// ---- crop drawings: recognisable at every stage, no emoji, pure shapes ----

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len / 3.2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, key, stage, cx, baseY, s) {
  const c = CROPS[key];
  if (stage === 0) {
    // Seeds: three dots resting on the soil.
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stem.
  ctx.strokeStyle = c.leaf;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - (stage === 1 ? 12 : 24) * s);
  ctx.stroke();
  if (stage === 1) {
    drawLeaf(ctx, cx, baseY - 12 * s, 12 * s, -0.7, c.leaf);
    drawLeaf(ctx, cx, baseY - 12 * s, 12 * s, 0.7, c.leaf);
    return;
  }
  drawLeaf(ctx, cx, baseY - 18 * s, 16 * s, -0.9, c.leaf);
  drawLeaf(ctx, cx, baseY - 20 * s, 16 * s, 0.9, c.leaf);
  drawLeaf(ctx, cx, baseY - 10 * s, 14 * s, -0.4, c.leaf);
  drawLeaf(ctx, cx, baseY - 10 * s, 14 * s, 0.4, c.leaf);
  if (stage === 2) {
    // A small bud: the promise of the fruit.
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.arc(cx, baseY - 28 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stage 3: the mature crop, big and unmistakable.
  if (key === 'carrot') {
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 11 * s, baseY - 26 * s);
    ctx.lineTo(cx + 11 * s, baseY - 26 * s);
    ctx.lineTo(cx, baseY - 2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d96f1e';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 6 * s, baseY - 20 * s);
    ctx.lineTo(cx + 6 * s, baseY - 20 * s);
    ctx.moveTo(cx - 4 * s, baseY - 14 * s);
    ctx.lineTo(cx + 4 * s, baseY - 14 * s);
    ctx.stroke();
  } else if (key === 'tomato') {
    for (const [dx, dy, r] of [[-10, -26, 8], [9, -30, 9], [0, -20, 7]]) {
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ec850';
      ctx.fillRect(cx + dx * s - 2 * s, baseY + (dy - r - 2) * s, 4 * s, 3 * s);
    }
  } else {
    // Pumpkin: a big ribbed fruit sitting on the soil.
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 14 * s, 20 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d96f1e';
    ctx.lineWidth = 2 * s;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s * 0.5, baseY - 14 * s, 6 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = c.leaf;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 27 * s);
    ctx.quadraticCurveTo(cx + 4 * s, baseY - 34 * s, cx + 9 * s, baseY - 32 * s);
    ctx.stroke();
  }
  // Sparkle: ready to harvest.
  ctx.fillStyle = '#fff3a0';
  for (const [dx, dy] of [[-24, -34], [24, -40], [28, -18]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * s, baseY + (dy - 5) * s);
    ctx.lineTo(cx + (dx + 2) * s, baseY + dy * s);
    ctx.lineTo(cx + dx * s, baseY + (dy + 5) * s);
    ctx.lineTo(cx + (dx - 2) * s, baseY + dy * s);
    ctx.closePath();
    ctx.fill();
  }
}

// The watering can, drawn in hand at the cursor and in the tool panel.
export function drawWateringCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || -0.15);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16 * s, -12 * s, 30 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#3570b0';
  ctx.fillRect(-16 * s, -12 * s, 30 * s, 6 * s);
  // Spout.
  ctx.strokeStyle = '#4a90d9';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(12 * s, -4 * s);
  ctx.lineTo(26 * s, -14 * s);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  ctx.beginPath();
  ctx.arc(27 * s, -15 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#3570b0';
  ctx.lineWidth = 3.5 * s;
  ctx.beginPath();
  ctx.arc(-16 * s, -1 * s, 8 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDrops(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(126, 200, 247, 0.9)';
  for (let i = 0; i < 3; i++) {
    const dy = ((t * 60 + i * 14) % 42);
    ctx.beginPath();
    ctx.arc(x + (i - 1) * 8, y + dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- layout: hit regions shared with input.js ----

export function layout() {
  const plots = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      plots.push({
        col, row,
        x: BOARD_X + col * (PLOT_W + PLOT_GAP_X),
        y: BOARD_Y + row * (PLOT_H + PLOT_GAP_Y),
        w: PLOT_W, h: PLOT_H,
      });
    }
  }
  const seeds = CROP_KEYS.map((key, i) => ({
    key, x: PANEL_X + 12, y: 150 + i * 46, w: PANEL_W - 24, h: 40,
    buy: { x: PANEL_X + PANEL_W - 62, y: 150 + i * 46 + 7, w: 50, h: 26 },
  }));
  return {
    plots, seeds,
    tools: [
      { key: 'water', x: PANEL_X + 12, y: 316, w: 128, h: 44 },
      { key: 'seed', x: PANEL_X + 148, y: 316, w: 132, h: 44 },
    ],
    endDay: { x: PANEL_X + 12, y: 470, w: PANEL_W - 24, h: 42 },
    start: { x: VIEW_W / 2 - 130, y: 430, w: 260, h: 54 },
    again: { x: VIEW_W / 2 - 130, y: 452, w: 260, h: 54 },
  };
}

// ---- the frame ----

export function render(ctx, world, mouse, now) {
  const t = now / 1000;
  // Grass.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#8ecb6e');
  g.addColorStop(1, '#5da83f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Fence along the top of the beds.
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(0, 108, 612, 8);
  for (let x = 28; x < 612; x += 48) ctx.fillRect(x, 92, 10, 24);

  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawBeds(ctx, world, t);
  drawSidebar(ctx, world);
  drawHint(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'end') drawEnd(ctx, world);
  if (world.screen === 'play') drawCursor(ctx, world, mouse, t);
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = GREEN_DARK;
  ctx.fillRect(0, 0, VIEW_W, 60);
  text(ctx, 'KEBUN GEMSEN', 28, 38, 26, CREAM, 'bold');
  text(ctx, 'a little garden game', 268, 38, 14, '#cfe8c0', 'normal');
  // Coins.
  coin(ctx, 560, 30, 13);
  text(ctx, `${world.coins}`, 580, 38, 24, '#ffe9a8', 'bold');
  // Level.
  text(ctx, `Lv ${levelOf(world)}`, 680, 38, 18, CREAM, 'bold');
  // Day + timer.
  text(ctx, `Day ${world.day} / ${SEASON_DAYS} · ${SEASON_NAME}`, 760, 30, 16, CREAM, 'bold');
  const frac = world.screen === 'play' ? Math.min(1, world.dayT / 30) : 0;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 760, 38, 172, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  roundRect(ctx, 760, 38, 172 * frac, 8, 4);
  ctx.fill();
}

function drawCalendar(ctx, world) {
  text(ctx, 'SEASON CALENDAR', 28, 84, 12, DARK, 'bold');
  const cellW = 80, cellH = 34;
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = 28 + (d - 1) * (cellW + 7);
    const y = 66;
    const isToday = d === world.day && world.screen === 'play';
    const isPast = d < world.day || world.screen === 'end';
    const key = FEATURED_BY_DAY[d - 1];
    ctx.fillStyle = isToday ? '#ffe9a8' : CREAM;
    roundRect(ctx, x, y, cellW, cellH, 6);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#e0a800' : '#b9c9a8';
    ctx.lineWidth = isToday ? 3 : 1.5;
    ctx.stroke();
    text(ctx, `Day ${d}`, x + 8, y + 15, 11, DARK, 'bold');
    // Featured crop mini-icon.
    ctx.fillStyle = CROPS[key].fruit;
    ctx.beginPath();
    ctx.arc(x + 14, y + 25, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${CROPS[key].name} x2`, x + 24, y + 29, 10, DARK, 'normal');
    if (isPast) {
      ctx.strokeStyle = '#3d6b35';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + cellW - 20, y + 8);
      ctx.lineTo(x + cellW - 14, y + 14);
      ctx.lineTo(x + cellW - 4, y + 2);
      ctx.stroke();
    }
    if (d === SEASON_DAYS) text(ctx, '★', x + cellW - 16, y + 15, 12, '#e0a800', 'bold');
  }
}

function drawBeds(ctx, world, t) {
  const L = layout();
  for (const r of L.plots) {
    const plot = world.plots[r.row * COLS + r.col];
    const wet = plot.water > 0;
    ctx.fillStyle = wet ? '#5e3d22' : '#8a5a33';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Soil furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + (r.h / 3) * i);
      ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 3) * i);
      ctx.stroke();
    }
    if (wet) {
      ctx.fillStyle = 'rgba(90, 160, 220, 0.25)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
      ctx.fill();
      drawDrops(ctx, r.x + r.w - 22, r.y + 8, t + r.col);
    }
    if (plot.crop) {
      const cx = r.x + r.w / 2;
      const baseY = r.y + r.h - 12;
      drawCrop(ctx, plot.crop, stageOf(plot), cx, baseY, 1);
      if (isMature(plot)) {
        text(ctx, 'READY!', cx, r.y + 16, 11, '#fff3a0', 'bold', 'center');
      } else {
        text(ctx, STAGE_NAMES[stageOf(plot)], cx, r.y + 16, 10, '#ffe9d0', 'bold', 'center');
      }
    } else {
      text(ctx, '+ plant', r.x + r.w / 2, r.y + r.h / 2 + 4, 12, 'rgba(255,248,231,0.75)', 'bold', 'center');
    }
  }
}

function drawSidebar(ctx, world) {
  const x = PANEL_X;
  ctx.fillStyle = CREAM;
  roundRect(ctx, x, 66, PANEL_W, 500, 12);
  ctx.fill();
  ctx.strokeStyle = '#b9c9a8';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'SEEDS  ·  click a row to pick it', x + 14, 92, 12, DARK, 'bold');
  const L = layout();
  for (const row of L.seeds) {
    const c = CROPS[row.key];
    const selected = world.selectedSeed === row.key && world.tool !== 'water';
    ctx.fillStyle = selected ? '#ffe9a8' : '#f3ead2';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e0a800';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.arc(row.x + 18, row.y + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, c.name, row.x + 34, row.y + 18, 14, DARK, 'bold');
    text(ctx, `${c.days}d · sells ${sellPriceOf(row.key, world.day)}c`, row.x + 34, row.y + 34, 11, '#6b7a5e', 'normal');
    text(ctx, `x${world.seeds[row.key]}`, row.x + 150, row.y + 25, 15, DARK, 'bold');
    // Buy button.
    ctx.fillStyle = '#3d6b35';
    roundRect(ctx, row.buy.x, row.buy.y, row.buy.w, row.buy.h, 6);
    ctx.fill();
    text(ctx, `+${c.seedPrice}c`, row.buy.x + 25, row.buy.y + 18, 11, CREAM, 'bold', 'center');
  }
  // Tools.
  text(ctx, 'TOOL IN HAND', x + 14, 306, 12, DARK, 'bold');
  for (const tool of L.tools) {
    const active = (tool.key === 'water' && world.tool === 'water')
      || (tool.key === 'seed' && world.tool !== 'water');
    ctx.fillStyle = active ? '#d7ecff' : '#eef3e6';
    roundRect(ctx, tool.x, tool.y, tool.w, tool.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#4a90d9' : '#b9c9a8';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.stroke();
    if (tool.key === 'water') {
      drawWateringCan(ctx, tool.x + 26, tool.y + 24, 0.8, 0);
      text(ctx, 'Water [W]', tool.x + 48, tool.y + 29, 13, DARK, 'bold');
    } else {
      ctx.fillStyle = CROPS[world.selectedSeed].fruit;
      ctx.beginPath();
      ctx.arc(tool.x + 26, tool.y + 22, 10, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${CROPS[world.selectedSeed].name} [1-3]`, tool.x + 44, tool.y + 29, 13, DARK, 'bold');
    }
  }
  // Harvest basket.
  text(ctx, 'HARVEST BASKET', x + 14, 392, 12, DARK, 'bold');
  let hx = x + 14;
  for (const key of CROP_KEYS) {
    ctx.fillStyle = CROPS[key].fruit;
    ctx.beginPath();
    ctx.arc(hx + 10, 412, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `x${world.harvest[key]}`, hx + 24, 417, 14, DARK, 'bold');
    hx += 78;
  }
  text(ctx, `Total harvest: ${world.totalHarvest}  ·  Goal: ${WIN_COINS} coins by Day 7`, x + 14, 440, 12, '#6b7a5e', 'normal');
  // End day button.
  const b = L.endDay;
  ctx.fillStyle = '#e07840';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, 'END DAY  [Space]', b.x + b.w / 2, b.y + 27, 17, '#fff', 'bold', 'center');
  text(ctx, 'Watered crops grow overnight.', x + 14, 524, 12, '#6b7a5e', 'normal');
  text(ctx, 'Dry beds do not grow. Soil stays', x + 14, 542, 12, '#6b7a5e', 'normal');
  text(ctx, 'moist into the next day.', x + 14, 560, 12, '#6b7a5e', 'normal');
}

function drawHint(ctx, world) {
  const tool = world.tool === 'water'
    ? 'Watering can in hand — click a bed to water it (or harvest when ready).'
    : `${CROPS[world.selectedSeed].name} seeds in hand — click an empty bed to plant.`;
  ctx.fillStyle = 'rgba(43, 58, 36, 0.85)';
  roundRect(ctx, 28, 452, 582, 54, 10);
  ctx.fill();
  text(ctx, tool, 44, 474, 13, CREAM, 'bold');
  text(ctx, world.message, 44, 494, 13, '#ffe9a8', 'normal');
  text(ctx, 'Keys: 1/2/3 seeds · W water · Space end day · R restart', 28, 532, 12, '#eaf5dd', 'normal');
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(30, 50, 25, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = CREAM;
  roundRect(ctx, VIEW_W / 2 - 320, 110, 640, 340, 16);
  ctx.fill();
  ctx.strokeStyle = '#e0a800';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'KEBUN GEMSEN', VIEW_W / 2, 168, 44, GREEN_DARK, 'bold', 'center');
  text(ctx, 'Plant it. Water it. Harvest it. Beat the season.', VIEW_W / 2, 200, 16, DARK, 'normal', 'center');
  text(ctx, '1  Pick a seed (1 / 2 / 3) — each crop grows on its own schedule.', VIEW_W / 2, 246, 15, DARK, 'normal', 'center');
  text(ctx, '2  Click a bed to plant, then water it with the can (W).', VIEW_W / 2, 274, 15, DARK, 'normal', 'center');
  text(ctx, '3  Harvest when it is READY. The day’s star crop pays double!', VIEW_W / 2, 302, 15, DARK, 'normal', 'center');
  text(ctx, '4  Reach 300 coins by Day 7 to win the Harvest Festival.', VIEW_W / 2, 330, 15, DARK, 'normal', 'center');
  const b = layout().start;
  ctx.fillStyle = '#3d6b35';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'START GARDENING', b.x + b.w / 2, b.y + 35, 20, CREAM, 'bold', 'center');
}

function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(30, 50, 25, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = CREAM;
  roundRect(ctx, VIEW_W / 2 - 300, 100, 600, 400, 16);
  ctx.fill();
  ctx.strokeStyle = world.won ? '#e0a800' : '#b9c9a8';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, world.won ? 'PANEN RAYA!' : 'SEASON OVER', VIEW_W / 2, 158, 40, GREEN_DARK, 'bold', 'center');
  text(ctx, world.won
    ? 'You beat the season — the Harvest Festival is yours!'
    : 'The season ended before the goal. Your garden still grew!', VIEW_W / 2, 190, 15, DARK, 'normal', 'center');
  text(ctx, `Final coins: ${world.coins}  (goal ${WIN_COINS})`, VIEW_W / 2, 240, 20, DARK, 'bold', 'center');
  text(ctx, `Harvested: ${world.totalHarvest} crops  ·  Planted: ${world.totalPlanted}  ·  Watered: ${world.totalWatered}`, VIEW_W / 2, 272, 15, DARK, 'normal', 'center');
  let hx = VIEW_W / 2 - 120;
  for (const key of CROP_KEYS) {
    ctx.fillStyle = CROPS[key].fruit;
    ctx.beginPath();
    ctx.arc(hx + 12, 312, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${CROPS[key].name} x${world.harvest[key]}`, hx + 28, 317, 15, DARK, 'bold');
    hx += 130;
  }
  text(ctx, `Garden level ${levelOf(world)}  ·  Spring, 7 days`, VIEW_W / 2, 360, 15, '#6b7a5e', 'normal', 'center');
  const b = layout().again;
  ctx.fillStyle = '#3d6b35';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'PLAY AGAIN  [R]', b.x + b.w / 2, b.y + 35, 20, CREAM, 'bold', 'center');
}

function drawCursor(ctx, world, mouse, t) {
  if (!mouse) return;
  const { x, y } = mouse;
  if (x < 0 || y < 0 || x > VIEW_W || y > VIEW_H) return;
  if (world.tool === 'water') {
    drawWateringCan(ctx, x, y, 1, -0.15);
    drawDrops(ctx, x + 26, y - 8, t);
  } else {
    // A seed packet in hand.
    ctx.fillStyle = '#c9a86a';
    roundRect(ctx, x - 12, y - 14, 24, 28, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = CROPS[world.selectedSeed].fruit;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}
