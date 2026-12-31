import { EventBus } from './EventBus.js';
import { settings } from './settings.js';
import { filterFineArt, measureView, view } from './view.js';

function measure() {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.floor(window.innerWidth * ratio);
  const height = Math.floor(window.innerHeight * ratio);
  measureView(width, height);
  return { ratio, width, height };
}

export function initialSize() {
  measure();
  return { width: view.width * view.sharpness, height: view.height * view.sharpness };
}

/** Resize and centre the canvas now, and again whenever the window or browser zoom changes. */
export function installScaling(game) {
  const apply = () => {
    const screen = measure();
    const { style } = game.canvas;

    game.scale.setZoom(view.scale / view.sharpness / screen.ratio);
    game.scale.resize(view.width * view.sharpness, view.height * view.sharpness);
    filterFineArt(game.textures);
    // Phaser leaves the old page size in place when the zoom becomes exactly 1.
    style.width = `${(view.width * view.scale) / screen.ratio}px`;
    style.height = `${(view.height * view.scale) / screen.ratio}px`;
    // Snap to physical pixels, otherwise the browser blurs or doubles rows.
    style.left = `${Math.floor((screen.width - view.width * view.scale) / 2) / screen.ratio}px`;
    style.top = `${Math.floor((screen.height - view.height * view.scale) / 2) / screen.ratio}px`;
    game.scale.refresh();
  };

  window.addEventListener('resize', apply);
  let { lowEffects } = settings;
  EventBus.on('settings:changed', () => {
    if (settings.lowEffects === lowEffects) return;
    lowEffects = settings.lowEffects;
    apply();
  });
  apply();
}
