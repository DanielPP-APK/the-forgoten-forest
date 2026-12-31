import Phaser from 'phaser';
import { VIEW } from '../config.js';
import assets from '../data/assets.json';
import { settings } from './settings.js';
import { computeView, sharpnessFor } from './viewSize.js';

/**
 * What the player sees. Everything in the game is placed in world pixels: width x height.
 * The canvas has `sharpness` times as many, and every camera zooms in by the same number.
 */
export const view = { width: 1, height: 1, scale: 1, sharpness: 1 };

export function measureView(screenWidth, screenHeight) {
  Object.assign(view, computeView(screenWidth, screenHeight, VIEW));
  view.sharpness = sharpnessFor(view.scale, settings.lowEffects);
}

/** Art with two pixels per world pixel only fits an even sharpness. Otherwise its pixels are blended. */
export function filterFineArt(textures) {
  const { LINEAR, NEAREST } = Phaser.Textures.FilterMode;
  for (const [key, { detail }] of Object.entries(assets.sheets)) {
    if (detail && textures.exists(key)) textures.get(key).setFilter(view.sharpness % detail === 0 ? NEAREST : LINEAR);
  }
}

/**
 * Phaser can round everything to world pixels, or nothing. We round to canvas pixels, which are finer.
 * It also assumes a zoom around the middle, while ours is from the top left corner.
 */
function preRender() {
  Phaser.Cameras.Scene2D.Camera.prototype.preRender.call(this);
  this.renderRoundPixels = true;
  const { scrollX, scrollY, displayWidth, displayHeight } = this;
  this.midPoint.set(scrollX + displayWidth / 2, scrollY + displayHeight / 2);
  this.worldView.setTo(Math.floor(scrollX), Math.floor(scrollY), Math.ceil(displayWidth) + 1, Math.ceil(displayHeight) + 1);
}

/** Every scene calls this first, so that it can work in world pixels. */
export function useView(scene) {
  const camera = scene.cameras.main.setOrigin(0).setRoundPixels(false);
  camera.preRender = preRender;
  const fit = () => camera.setZoom(view.sharpness);
  fit();
  scene.scale.on('resize', fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off('resize', fit));
}
