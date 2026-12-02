// Kebun Gemsen — mouse and keyboard input. One job: turn clicks and keys
// into world actions, using the hit regions render.js lays out.

import { CROP_KEYS } from './config.js';
import { actOnPlot, buySeed, endDay, plotAt, restart } from './world.js';
import { layout } from './render.js';

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function attachInput(canvas, worldRef, onAction) {
  const mouse = { x: -1, y: -1 };
  let world = worldRef.world;

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.x = -1;
    mouse.y = -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPos(event);
    world = worldRef.world;
    const L = layout();
    if (world.screen === 'title') {
      if (inside(p, L.start)) {
        world.screen = 'play';
        onAction('start');
      }
      return;
    }
    if (world.screen === 'end') {
      if (inside(p, L.again)) {
        worldRef.world = restart(world);
        onAction('restart');
      }
      return;
    }
    // Sidebar: buy a seed.
    for (const row of L.seeds) {
      if (inside(p, row.buy)) {
        if (buySeed(world, row.key)) onAction('buy');
        return;
      }
      if (inside(p, row)) {
        world.selectedSeed = row.key;
        world.tool = row.key;
        onAction('select');
        return;
      }
    }
    // Sidebar: tools.
    for (const tool of L.tools) {
      if (inside(p, tool)) {
        world.tool = tool.key === 'water' ? 'water' : world.selectedSeed;
        onAction('tool');
        return;
      }
    }
    // Sidebar: end the day.
    if (inside(p, L.endDay)) {
      if (endDay(world)) onAction('endday');
      return;
    }
    // The beds.
    for (const r of L.plots) {
      if (inside(p, r)) {
        const action = actOnPlot(world, plotAt(world, r.col, r.row));
        if (action !== 'none') onAction(action);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    world = worldRef.world;
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    if (world.screen === 'title' && (k === 'enter' || k === ' ')) {
      world.screen = 'play';
      onAction('start');
      return;
    }
    if (world.screen === 'end' && k === 'r') {
      worldRef.world = restart(world);
      onAction('restart');
      return;
    }
    if (world.screen !== 'play') return;
    if (k === '1' || k === '2' || k === '3') {
      world.selectedSeed = CROP_KEYS[Number(k) - 1];
      world.tool = world.selectedSeed;
      onAction('select');
    } else if (k === 'w' || k === '4') {
      world.tool = 'water';
      onAction('tool');
    } else if (k === ' ') {
      event.preventDefault();
      if (endDay(world)) onAction('endday');
    } else if (k === 'r') {
      worldRef.world = restart(world);
      onAction('restart');
    }
  });

  return mouse;
}
