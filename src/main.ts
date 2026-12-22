/* Box – Das Würfels-Abenteuer: browser entry point */
import { createAudio } from './core/audio.js';
import { attachKeyboard, createInput } from './core/input.js';
import { installDebugApi, parseDebugParams } from './debug.js';
import { createGame, startLevel } from './game.js';
import { renderGame, tickGame } from './loop.js';

const canvas = document.getElementById('cv');
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Canvas #cv not found');
}
const ctx = canvas.getContext('2d');
if (!ctx) {
  throw new Error('2D context unavailable');
}

const input = createInput();
const audio = createAudio();
attachKeyboard(input, audio);

const game = createGame(input, audio);
installDebugApi(game);

const params = parseDebugParams(window.location.search);
if (params.level !== undefined) {
  startLevel(game, params.level, { area: params.area });
}

function frame(): void {
  tickGame(game);
  renderGame(ctx as CanvasRenderingContext2D, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
