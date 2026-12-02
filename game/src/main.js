// Kebun Gemsen — game loop and wiring. One job: run the frame loop, count
// the day timer, play a tiny blip on each action, and stage a screenshot
// state when the URL asks for one (?shot=start|play|end&seed=1).

import { DAY_SECONDS, VIEW_H, VIEW_W } from './config.js';
import { createWorld, endDay } from './world.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

const worldRef = { world: createWorld(seed) };
let audio = null;

function blip(freq) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.06, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.13);
  } catch {
    // Sound is garnish: a garden that cannot beep still plays.
  }
}

const SOUNDS = {
  plant: 520, water: 340, harvest: 780, buy: 620,
  select: 440, tool: 440, endday: 300, start: 660, restart: 660,
};

const mouse = attachInput(canvas, worldRef, (action) => {
  if (SOUNDS[action]) blip(SOUNDS[action]);
});

// A screenshot URL stages its garden once and holds the frame still.
// The staged frame also parks the watering can over a bed, so the shot
// shows the can in hand exactly as a player would hold it.
let staged = false;
if (shotName) {
  worldRef.world = stageShot(shotName, seed);
  staged = true;
  mouse.x = 300;
  mouse.y = 185;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const world = worldRef.world;
  if (!staged && world.screen === 'play') {
    world.dayT += dt;
    if (world.dayT >= DAY_SECONDS) endDay(worldRef.world);
  }
  render(ctx, worldRef.world, mouse, now);
  if (!staged) requestAnimationFrame(frame);
}

render(ctx, worldRef.world, mouse, performance.now());
requestAnimationFrame(frame);
