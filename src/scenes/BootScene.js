import Phaser from 'phaser';
import assets from '../data/assets.json';
import zones from '../data/zones.json';
import { FONT } from '../config.js';
import { hideMessage, showMessage } from '../core/message.js';

/** Loads what every zone needs, then starts the first zone. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.failed = [];
    this.load.on('loaderror', (file) => this.failed.push(file.src));

    for (const [key, sheet] of Object.entries(assets.sheets)) {
      this.load.spritesheet(key, sheet.file, {
        frameWidth: sheet.frameWidth,
        frameHeight: sheet.frameHeight
      });
    }
    for (const [key, file] of Object.entries(assets.images)) this.load.image(key, file);
  }

  create() {
    if (this.failed.length > 0) {
      showMessage(`Could not load: ${this.failed.join(', ')}. Reload the page to try again.`);
      return;
    }
    this.createFont();
    this.createAnimations();
    hideMessage();
    this.scene.launch('Hud');
    this.scene.start('Zone', { zoneId: zones.start });
  }

  createFont() {
    const { image, ...grid } = assets.font;
    this.cache.bitmapFont.add(
      FONT,
      Phaser.GameObjects.RetroFont.Parse(this, {
        image,
        ...grid,
        chars: Phaser.GameObjects.RetroFont.TEXT_SET1,
        offset: { x: 0, y: 0 },
        spacing: { x: 0, y: 0 }
      })
    );
  }

  createAnimations() {
    for (const [sheet, set] of Object.entries(assets.animations)) {
      set.rows.forEach((side, row) => {
        for (const [action, { from, count, fps }] of Object.entries(set.actions)) {
          const start = row * set.columns + from;
          this.anims.create({
            key: `${sheet}_${action}_${side}`,
            frames: this.anims.generateFrameNumbers(sheet, { start, end: start + count - 1 }),
            frameRate: fps,
            repeat: -1
          });
        }
      });
    }
  }
}
