// Kebun Gemsen — deterministic screenshot staging. One job: build the exact
// garden state each screenshot shows, from a seed, with no real time and no
// mouse. The live game never calls this; the screenshots do, through
// ?shot=start|play|end&seed=1 in the page URL.

import { CROPS } from './config.js';
import { createWorld, endDay, harvest, plant, water } from './world.js';

function setPlot(world, col, row, crop, growth, wet) {
  const plot = world.plots[row * 4 + col];
  plot.crop = crop;
  plot.growth = growth;
  plot.water = wet ? 1 : 0;
  return plot;
}

// Stage one named shot. Pure and deterministic: the same name and seed
// always stage the same garden.
export function stageShot(name, seed) {
  const world = createWorld(seed);
  world.screen = 'play';
  if (name === 'start') {
    // Day 1: fresh beds, a few seeds just planted, the can in hand.
    world.coins = 50;
    world.seeds = { carrot: 5, tomato: 3, pumpkin: 2 };
    world.tool = 'water';
    world.selectedSeed = 'carrot';
    setPlot(world, 0, 0, 'carrot', 0, true);
    setPlot(world, 1, 0, 'tomato', 0, true);
    setPlot(world, 2, 1, 'carrot', 0, false);
    setPlot(world, 0, 2, 'pumpkin', 0, false);
    world.message = 'Day 1 — plant your first seeds, then water them!';
    return world;
  }
  if (name === 'play') {
    // Day 4: crops at every stage of growth, wet and dry beds side by side,
    // the basket already filling, the can in hand.
    world.day = 4;
    world.coins = 148;
    world.seeds = { carrot: 3, tomato: 2, pumpkin: 1 };
    world.harvest = { carrot: 4, tomato: 2, pumpkin: 0 };
    world.totalHarvest = 6;
    world.totalPlanted = 11;
    world.totalWatered = 9;
    world.tool = 'water';
    world.selectedSeed = 'tomato';
    setPlot(world, 0, 0, 'carrot', 2, true);   // mature carrot
    setPlot(world, 1, 0, 'tomato', 2, true);   // growing tomato
    setPlot(world, 2, 0, 'pumpkin', 1, true);  // sprouting pumpkin
    setPlot(world, 3, 0, 'tomato', 3, true);   // mature tomato, READY
    setPlot(world, 0, 1, 'carrot', 0, true);   // just seeded
    setPlot(world, 1, 1, 'pumpkin', 3, false); // growing, dry bed
    setPlot(world, 2, 1, 'tomato', 1, false);  // sprout, dry bed
    setPlot(world, 3, 1, 'carrot', 1, true);   // sprout
    setPlot(world, 0, 2, 'pumpkin', 4, true);  // mature pumpkin, READY
    setPlot(world, 1, 2, 'tomato', 2, true);   // growing tomato
    setPlot(world, 2, 2, 'carrot', 2, true);   // mature carrot
    world.message = 'Day 4 — Tomato is the star crop today (pays double)!';
    return world;
  }
  if (name === 'end') {
    // Day 7, Harvest Festival: full beds, a full basket, festival prices.
    world.day = 7;
    world.coins = 486;
    world.seeds = { carrot: 4, tomato: 3, pumpkin: 2 };
    world.harvest = { carrot: 9, tomato: 6, pumpkin: 3 };
    world.totalHarvest = 18;
    world.totalPlanted = 22;
    world.totalWatered = 19;
    world.tool = 'water';
    world.selectedSeed = 'pumpkin';
    setPlot(world, 0, 0, 'pumpkin', 4, true);
    setPlot(world, 1, 0, 'tomato', 3, true);
    setPlot(world, 2, 0, 'carrot', 2, true);
    setPlot(world, 3, 0, 'pumpkin', 4, true);
    setPlot(world, 0, 1, 'tomato', 3, true);
    setPlot(world, 1, 1, 'pumpkin', 3, true);
    setPlot(world, 2, 1, 'carrot', 2, false);
    setPlot(world, 3, 1, 'tomato', 2, true);
    setPlot(world, 0, 2, 'carrot', 2, true);
    setPlot(world, 1, 2, 'pumpkin', 4, true);
    setPlot(world, 2, 2, 'tomato', 3, true);
    setPlot(world, 3, 2, 'pumpkin', 2, false);
    world.message = 'Day 7 — Harvest Festival! Every crop pays double!';
    return world;
  }
  return world;
}

// A scripted playthrough used by the logic test: plant, water, grow a day,
// harvest — proving the rules work end to end without a browser.
export function scriptedPlaythrough() {
  const world = createWorld(1);
  world.screen = 'play';
  const log = [];
  world.selectedSeed = 'carrot';
  world.tool = 'carrot';
  const p00 = world.plots[0];
  log.push(['plant carrot', plant(world, p00)]);
  log.push(['water', water(world, p00)]);
  log.push(['end day 1', endDay(world)]);
  log.push(['water again', water(world, p00)]);
  log.push(['end day 2', endDay(world)]);
  log.push(['mature?', world.plots[0].growth >= CROPS.carrot.days]);
  log.push(['harvest', harvest(world, p00)]);
  log.push(['coins', world.coins]);
  log.push(['harvest count', world.harvest.carrot]);
  return { world, log };
}
