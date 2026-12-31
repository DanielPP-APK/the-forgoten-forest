import assets from '../data/assets.json';
import palette from '../data/palette.json';
import { FONT } from '../config.js';

/** A palette color as the number Phaser wants. */
export const color = (name) => parseInt(palette[name].slice(1), 16);

export const TONES = { info: 'bone', good: 'moss_light', warn: 'gold', bad: 'crimson' };

/** An item or spell, 16 world pixels wide. */
export function addIcon(scene, x, y, frame = 0) {
  return scene.add.image(x, y, 'items', frame).setScale(1 / assets.sheets.items.detail);
}

export function addText(scene, x, y, text, tint = 'bone') {
  return scene.add.bitmapText(x, y, FONT, text).setTint(color(tint));
}
