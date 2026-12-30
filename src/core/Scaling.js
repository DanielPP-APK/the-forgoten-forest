import { VIEW } from '../config.js';
import { computeView } from './viewSize.js';

function screenSize() {
  const ratio = window.devicePixelRatio || 1;
  return {
    ratio,
    width: Math.floor(window.innerWidth * ratio),
    height: Math.floor(window.innerHeight * ratio)
  };
}

export function initialView() {
  const { width, height } = screenSize();
  return computeView(width, height, VIEW);
}

/** Resize and centre the canvas now, and again whenever the window or browser zoom changes. */
export function installScaling(game) {
  const apply = () => {
    const screen = screenSize();
    const view = computeView(screen.width, screen.height, VIEW);
    const { style } = game.canvas;

    game.scale.setZoom(view.scale / screen.ratio);
    game.scale.resize(view.width, view.height);
    // Phaser leaves the old page size in place when the zoom becomes exactly 1.
    style.width = `${(view.width * view.scale) / screen.ratio}px`;
    style.height = `${(view.height * view.scale) / screen.ratio}px`;
    // Snap to physical pixels, otherwise the browser blurs or doubles rows.
    style.left = `${Math.floor((screen.width - view.width * view.scale) / 2) / screen.ratio}px`;
    style.top = `${Math.floor((screen.height - view.height * view.scale) / 2) / screen.ratio}px`;
    game.scale.refresh();
  };

  window.addEventListener('resize', apply);
  apply();
}
