import Phaser from 'phaser';
import controls from '../data/controls.json';
import palette from '../data/palette.json';
import { FONT } from '../config.js';
import { listen } from '../core/EventBus.js';

const MARGIN = 6;
const color = (name) => Phaser.Display.Color.HexStringToColor(palette[name]).color;

/** Overlay drawn above the world. */
export class HudScene extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  create() {
    this.fps = this.add.bitmapText(0, 0, FONT, '').setOrigin(1, 0).setTint(color('moss_light'));
    this.title = this.add.bitmapText(0, 0, FONT, '').setOrigin(0.5, 0).setTint(color('bone'));
    this.hint = this.add
      .bitmapText(0, 0, FONT, controls.hint)
      .setOrigin(0.5, 1)
      .setTint(color('bone'));

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off('resize', this.layout, this)
    );
    listen(this, 'zone:entered', ({ name }) => this.showTitle(name));

    this.time.addEvent({ delay: 500, loop: true, callback: this.updateFps, callbackScope: this });
    this.fadeOut(this.hint, 9000);
  }

  layout() {
    const { width, height } = this.scale;
    this.fps.setPosition(width - MARGIN, MARGIN);
    this.title.setPosition(Math.round(width / 2), 40);
    this.hint.setPosition(Math.round(width / 2), height - MARGIN);
  }

  updateFps() {
    this.fps.setText(`${Math.round(this.game.loop.actualFps)} FPS`);
  }

  showTitle(name) {
    this.title.setText(name).setAlpha(1);
    this.fadeOut(this.title, 2500);
  }

  fadeOut(target, delay) {
    this.tweens.killTweensOf(target);
    this.tweens.add({ targets: target, alpha: 0, delay, duration: 800 });
  }
}
