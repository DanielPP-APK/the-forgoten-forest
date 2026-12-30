import palette from '../data/palette.json';
import { FONT } from '../config.js';

/** A palette color as the number Phaser wants. */
export const color = (name) => parseInt(palette[name].slice(1), 16);

export const TONES = { info: 'bone', good: 'moss_light', warn: 'gold', bad: 'crimson' };

export function addText(scene, x, y, text, tint = 'bone') {
  return scene.add.bitmapText(x, y, FONT, text).setTint(color(tint));
}
