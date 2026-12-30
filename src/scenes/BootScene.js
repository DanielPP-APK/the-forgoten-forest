import Phaser from 'phaser';
import assets from '../data/assets.json';
import { FONT } from '../config.js';
import { hideMessage, showMessage } from '../core/message.js';

/** Loads what every zone needs, then opens the main menu. */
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
    this.createLights();
    this.scene.launch('Menu');
    this.scene.start('Title');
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
    const add = (key, sheet, start, { count, fps, loop = true }) =>
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(sheet, { start, end: start + count - 1 }),
        frameRate: fps,
        repeat: loop ? -1 : 0
      });

    for (const [sheet, { rows, columns, actions }] of Object.entries(assets.directional)) {
      rows.forEach((side, row) => {
        for (const [action, animation] of Object.entries(actions)) {
          add(`${sheet}_${action}_${side}`, sheet, row * columns + animation.from, animation);
        }
      });
    }
    for (const [key, animation] of Object.entries(assets.animations)) {
      add(key, animation.sheet, animation.from, animation);
    }
  }

  /** Soft shapes that are light, not art: a round glow and a small impact ring. */
  createLights() {
    const light = this.textures.createCanvas('fx_light', 128, 128);
    const gradient = light.context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    light.context.fillStyle = gradient;
    light.context.fillRect(0, 0, 128, 128);
    light.refresh();

    const hit = this.make.graphics({ add: false });
    hit.lineStyle(1, 0xf6f1de).strokeCircle(6, 6, 4);
    hit.generateTexture('fx_hit', 12, 12).destroy();
  }
}
