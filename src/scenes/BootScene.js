import Phaser from 'phaser';
import assets from '../data/assets.json';
import palette from '../data/palette.json';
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

    this.createWeather();

    const bolt = this.make.graphics({ add: false });
    bolt.fillStyle(0xffffff, 0.5).fillEllipse(8, 5, 15, 9).fillStyle(0xffffff).fillCircle(11, 5, 3);
    bolt.generateTexture('fx_bolt', 16, 10).destroy();

    const hit = this.make.graphics({ add: false });
    hit.lineStyle(1, 0xf6f1de).strokeCircle(6, 6, 4);
    hit.generateTexture('fx_hit', 12, 12).destroy();
  }

  /** Rain and fog as pictures that repeat without a seam. */
  createWeather() {
    const size = 256;
    const random = new Phaser.Math.RandomDataGenerator(['weather']);
    const rain = this.textures.createCanvas('fx_rain', size, size);
    rain.context.fillStyle = palette.ice;
    for (let i = 0; i < 90; i++) {
      const [x, y] = [random.between(0, size - 1), random.between(0, size - 1)];
      // Drops fall slightly to the left, and wrap around the edges.
      for (let j = 0; j < 9; j++) rain.context.fillRect((x - Math.floor(j / 4) + size) % size, (y + j) % size, 1, 1);
    }
    rain.refresh();

    const fog = this.textures.createCanvas('fx_fog', size, size);
    for (let i = 0; i < 26; i++) {
      const [x, y, radius] = [random.between(0, size), random.between(0, size), random.between(40, 90)];
      for (const dx of [-size, 0, size]) {
        for (const dy of [-size, 0, size]) {
          const puff = fog.context.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, radius);
          puff.addColorStop(0, `${palette.fog}40`);
          puff.addColorStop(1, `${palette.fog}00`);
          fog.context.fillStyle = puff;
          fog.context.fillRect(0, 0, size, size);
        }
      }
    }
    fog.refresh();
  }
}
