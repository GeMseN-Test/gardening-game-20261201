// Kebun Gemsen — game configuration: crops, season, board, economy.
// One job: every number the game balances lives here, nowhere else.

export const VIEW_W = 960;
export const VIEW_H = 600;

export const SEASON_NAME = 'Spring';
export const SEASON_DAYS = 7;
export const DAY_SECONDS = 30;
export const START_COINS = 50;
export const WIN_COINS = 300;

// Board: 4 columns x 3 rows of garden beds.
export const COLS = 4;
export const ROWS = 3;
export const PLOT_W = 132;
export const PLOT_H = 92;
export const PLOT_GAP_X = 18;
export const PLOT_GAP_Y = 16;
export const BOARD_X = 28;
export const BOARD_Y = 128;

// Sidebar panel on the right side of the canvas.
export const PANEL_X = 640;
export const PANEL_W = 292;

// Crops: each pays off on a different schedule — the core choice of the
// game is what to plant now versus what the season rewards today.
export const CROPS = {
  carrot: {
    key: 'carrot', name: 'Carrot', days: 2, seedPrice: 5, sellPrice: 12,
    leaf: '#3fae5a', fruit: '#ff8c42', soil: '#7a5230',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', days: 3, seedPrice: 10, sellPrice: 25,
    leaf: '#2f9e4f', fruit: '#e63b2e', soil: '#7a5230',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', days: 4, seedPrice: 20, sellPrice: 60,
    leaf: '#4c9a3f', fruit: '#f5821f', soil: '#7a5230',
  },
};
export const CROP_KEYS = ['carrot', 'tomato', 'pumpkin'];

// Growth stages, shown as 0..3 so a plant is recognisable at every stage:
// 0 seed dots, 1 sprout, 2 growing plant, 3 mature and ready to harvest.
export const STAGE_NAMES = ['Seeded', 'Sprout', 'Growing', 'Ready!'];

// Starting seed stock.
export const START_SEEDS = { carrot: 6, tomato: 4, pumpkin: 2 };

// The season's featured crop, one per day: harvesting it today pays double.
// Day 7 is the Harvest Festival — every crop pays double.
export const FEATURED_BY_DAY = [
  'carrot', 'tomato', 'pumpkin', 'tomato', 'carrot', 'pumpkin', 'tomato',
];

// Tools the player holds. The watering can is always in hand: clicking a
// bed waters it, clicking with a seed selected plants that seed.
export const TOOLS = {
  water: { key: 'water', name: 'Watering Can', hint: 'Click a bed to water it' },
  carrot: { key: 'carrot', name: 'Carrot Seeds', hint: 'Click an empty bed to plant' },
  tomato: { key: 'tomato', name: 'Tomato Seeds', hint: 'Click an empty bed to plant' },
  pumpkin: { key: 'pumpkin', name: 'Pumpkin Seeds', hint: 'Click an empty bed to plant' },
};

// Water carries between days: one watering covers about two days of growth.
export const WATER_PER_WATERING = 1.0;
export const WATER_USED_PER_DAY = 0.5;

// Level: one garden level per 5 harvests.
export const HARVESTS_PER_LEVEL = 5;
