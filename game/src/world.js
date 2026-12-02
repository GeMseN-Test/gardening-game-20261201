// Kebun Gemsen — garden state and rules. One job: what the garden is and
// what planting, watering, harvesting and ending a day do to it.
// The renderer only reads this state; input only calls these functions.

import {
  COLS, ROWS, CROPS, CROP_KEYS, FEATURED_BY_DAY, SEASON_DAYS,
  START_COINS, START_SEEDS, WATER_PER_WATERING, WATER_USED_PER_DAY,
  HARVESTS_PER_LEVEL, WIN_COINS,
} from './config.js';

export function featuredCrop(day) {
  return FEATURED_BY_DAY[(day - 1) % FEATURED_BY_DAY.length];
}

export function isFestival(day) {
  return day >= SEASON_DAYS;
}

export function sellPriceOf(cropKey, day) {
  const base = CROPS[cropKey].sellPrice;
  if (isFestival(day) || featuredCrop(day) === cropKey) return base * 2;
  return base;
}

export function plotAt(world, col, row) {
  return world.plots[row * COLS + col];
}

export function createWorld(seed) {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    plots.push({ crop: null, growth: 0, water: 0 });
  }
  return {
    seed,
    screen: 'title', // 'title' | 'play' | 'end'
    day: 1,
    dayT: 0, // seconds into the current day
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { carrot: 0, tomato: 0, pumpkin: 0 },
    plots,
    tool: 'water',
    selectedSeed: 'carrot',
    totalHarvest: 0,
    totalPlanted: 0,
    totalWatered: 0,
    message: 'Welcome to your garden! Pick a seed, plant it, water it.',
    messageT: 0,
    won: false,
  };
}

export function levelOf(world) {
  return 1 + Math.floor(world.totalHarvest / HARVESTS_PER_LEVEL);
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const days = CROPS[plot.crop].days;
  const stage = Math.floor((plot.growth / days) * 3);
  return Math.min(3, Math.max(0, stage));
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

export function canPlant(world, plot) {
  return plot.crop === null && world.seeds[world.selectedSeed] > 0;
}

export function plant(world, plot) {
  if (plot.crop !== null) return false;
  const key = world.selectedSeed;
  if (world.seeds[key] <= 0) {
    setMessage(world, `No ${CROPS[key].name} seeds left — buy more at the market!`);
    return false;
  }
  world.seeds[key]--;
  plot.crop = key;
  plot.growth = 0;
  plot.water = 0;
  world.totalPlanted++;
  setMessage(world, `${CROPS[key].name} planted! Water it to help it grow.`);
  return true;
}

export function water(world, plot) {
  if (plot.crop === null) {
    setMessage(world, 'Nothing planted here yet — pick a seed first.');
    return false;
  }
  if (plot.water >= WATER_PER_WATERING) {
    setMessage(world, 'This bed is already soaked.');
    return false;
  }
  plot.water = WATER_PER_WATERING;
  world.totalWatered++;
  setMessage(world, 'Watered! Moist soil keeps working into tomorrow.');
  return true;
}

export function harvest(world, plot) {
  if (!isMature(plot)) return false;
  const key = plot.crop;
  const pay = sellPriceOf(key, world.day);
  world.coins += pay;
  world.harvest[key]++;
  world.totalHarvest++;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 0;
  const bonus = isFestival(world.day)
    ? ' (festival x2!)'
    : featuredCrop(world.day) === key ? ' (star crop x2!)' : '';
  setMessage(world, `Harvested a ${CROPS[key].name} for ${pay} coins${bonus}`);
  return true;
}

// A click on a plot does the right thing for the tool in hand.
export function actOnPlot(world, plot) {
  if (world.screen !== 'play') return 'none';
  if (world.tool === 'water') {
    if (plot.crop !== null && isMature(plot)) return harvest(world, plot) ? 'harvest' : 'none';
    return water(world, plot) ? 'water' : 'none';
  }
  if (isMature(plot)) return harvest(world, plot) ? 'harvest' : 'none';
  if (plot.crop === null) return plant(world, plot) ? 'plant' : 'none';
  return water(world, plot) ? 'water' : 'none';
}

// End the day: watered crops grow one step, soil dries a little, seeds
// restock at the market, and the calendar moves on.
export function endDay(world) {
  if (world.screen !== 'play') return false;
  for (const plot of world.plots) {
    if (plot.crop !== null && plot.water > 0) {
      plot.growth = Math.min(CROPS[plot.crop].days, plot.growth + 1);
      plot.water = Math.max(0, plot.water - WATER_USED_PER_DAY);
    }
  }
  // The market restocks one seed of each kind overnight.
  for (const key of CROP_KEYS) world.seeds[key] += 1;
  world.dayT = 0;
  if (world.day >= SEASON_DAYS) {
    world.screen = 'end';
    world.won = world.coins >= WIN_COINS;
    setMessage(world, world.won
      ? 'HARVEST FESTIVAL! You beat the season!'
      : 'The season is over. Your garden did its best!');
  } else {
    world.day++;
    setMessage(world, `Day ${world.day} — today's star crop is ${CROPS[featuredCrop(world.day)].name} (pays double)!`);
  }
  return true;
}

export function buySeed(world, key) {
  const price = CROPS[key].seedPrice;
  if (world.coins < price) {
    setMessage(world, `Not enough coins for ${CROPS[key].name} seeds (${price}).`);
    return false;
  }
  world.coins -= price;
  world.seeds[key]++;
  setMessage(world, `Bought 1 ${CROPS[key].name} seed for ${price} coins.`);
  return true;
}

export function setMessage(world, text) {
  world.message = text;
  world.messageT = 0;
}

export function restart(world) {
  const fresh = createWorld(world.seed);
  fresh.screen = 'play';
  return fresh;
}
